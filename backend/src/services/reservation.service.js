
const pool = require('../config/db');
const HttpError = require('../utils/http-error');

async function createReservation(data) {
  const start = new Date(data.start_time);
  const end = new Date(data.end_time);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end <= start
  ) {
    throw new HttpError(
      422,
      'Waktu selesai harus lebih besar daripada waktu mulai.'
    );
  }

  // Pastikan fasilitas tidak dikirim lebih dari satu kali.
  const ids = data.items.map((item) => Number(item.facility_id));

  if (new Set(ids).size !== ids.length) {
    throw new HttpError(
      422,
      'Fasilitas yang sama tidak boleh dikirim lebih dari sekali.'
    );
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Lock fasilitas selama proses validasi.
    for (const item of data.items) {
      const facilityResult = await client.query(
        `SELECT
           facility_id,
           facility_name,
           quantity,
           availability_status,
           condition_status
         FROM facilities
         WHERE facility_id = $1
         FOR UPDATE`,
        [item.facility_id]
      );

      const facility = facilityResult.rows[0];

      if (!facility) {
        throw new HttpError(
          404,
          `Fasilitas ID ${item.facility_id} tidak ditemukan.`
        );
      }

      if (
        facility.availability_status !== 'available' ||
        facility.condition_status !== 'good'
      ) {
        throw new HttpError(
          409,
          `Fasilitas "${facility.facility_name}" sedang tidak tersedia.`
        );
      }

      if (Number(item.quantity) > Number(facility.quantity)) {
        throw new HttpError(
          422,
          `Jumlah "${facility.facility_name}" melebihi stok fasilitas.`
        );
      }

      // Hitung jumlah fasilitas yang sudah dipesan
      // pada rentang waktu yang sama.
      const usedResult = await client.query(
        `SELECT COALESCE(SUM(ri.quantity), 0)::int AS used_quantity
         FROM reservation_items ri
         JOIN reservations r
           ON r.reservation_id = ri.reservation_id
         WHERE ri.facility_id = $1
           AND r.status IN ('pending', 'approved')
           AND r.start_time < $3
           AND r.end_time > $2`,
        [item.facility_id, start, end]
      );

      const used = Number(usedResult.rows[0].used_quantity);

      if (used + Number(item.quantity) > Number(facility.quantity)) {
        throw new HttpError(
          409,
          `Stok "${facility.facility_name}" tidak mencukupi pada rentang waktu tersebut.`
        );
      }
    }

    // Simpan data utama peminjaman.
    const reservationResult = await client.query(
      `INSERT INTO reservations
       (
         borrower_nim,
         borrower_name,
         borrower_phone,
         purpose,
         start_time,
         end_time,
         status
       )
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')
       RETURNING *`,
      [
        data.borrower_nim,
        data.borrower_name,
        data.borrower_phone,
        data.purpose,
        start,
        end
      ]
    );

    const reservation = reservationResult.rows[0];

    // Simpan fasilitas yang dipinjam.
    for (const item of data.items) {
      await client.query(
        `INSERT INTO reservation_items
         (reservation_id, facility_id, quantity)
         VALUES ($1, $2, $3)`,
        [
          reservation.reservation_id,
          item.facility_id,
          item.quantity
        ]
      );
    }

    // Simpan riwayat awal pengajuan.
    // changed_at disesuaikan dengan struktur database.
    await client.query(
      `INSERT INTO reservation_status_histories
       (
         reservation_id,
         old_status,
         new_status,
         notes,
         changed_at
       )
       VALUES ($1, NULL, 'pending', $2, CURRENT_TIMESTAMP)`,
      [
        reservation.reservation_id,
        'Pengajuan peminjaman dibuat.'
      ]
    );

    await client.query('COMMIT');

    return reservation;

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;

  } finally {
    client.release();
  }
}

async function findByNim(nim) {
  const result = await pool.query(
    `SELECT
       r.*,
       COALESCE(
         json_agg(
           json_build_object(
             'facility_id', f.facility_id,
             'facility_name', f.facility_name,
             'quantity', ri.quantity
           )
         ) FILTER (WHERE ri.reservation_item_id IS NOT NULL),
         '[]'
       ) AS items
     FROM reservations r
     LEFT JOIN reservation_items ri
       ON ri.reservation_id = r.reservation_id
     LEFT JOIN facilities f
       ON f.facility_id = ri.facility_id
     WHERE r.borrower_nim = $1
     GROUP BY r.reservation_id
     ORDER BY r.created_at DESC`,
    [nim]
  );

  return result.rows;
}

async function findAll() {
  const result = await pool.query(
    `SELECT
       r.*,
       COALESCE(
         json_agg(
           json_build_object(
             'facility_id', f.facility_id,
             'facility_name', f.facility_name,
             'quantity', ri.quantity
           )
         ) FILTER (WHERE ri.reservation_item_id IS NOT NULL),
         '[]'
       ) AS items
     FROM reservations r
     LEFT JOIN reservation_items ri
       ON ri.reservation_id = r.reservation_id
     LEFT JOIN facilities f
       ON f.facility_id = ri.facility_id
     GROUP BY r.reservation_id
     ORDER BY r.created_at DESC`
  );

  return result.rows;
}

async function updateStatus(id, status, adminId, notes) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Periksa pengajuan yang akan diproses.
    const currentResult = await client.query(
      `SELECT *
       FROM reservations
       WHERE reservation_id = $1
       FOR UPDATE`,
      [id]
    );

    const current = currentResult.rows[0];

    if (!current) {
      throw new HttpError(
        404,
        'Pengajuan peminjaman tidak ditemukan.'
      );
    }

    if (current.status !== 'pending') {
      throw new HttpError(
        409,
        'Hanya pengajuan berstatus pending yang dapat diproses.'
      );
    }

    // Perbarui status pengajuan.
    const updatedResult = await client.query(
      `UPDATE reservations
       SET
         status = $1,
         admin_notes = $2,
         updated_at = CURRENT_TIMESTAMP
       WHERE reservation_id = $3
       RETURNING *`,
      [status, notes || null, id]
    );

    // Simpan riwayat perubahan status.
    // changed_at disesuaikan dengan struktur database.
    await client.query(
      `INSERT INTO reservation_status_histories
       (
         reservation_id,
         admin_id,
         old_status,
         new_status,
         notes,
         changed_at
       )
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)`,
      [
        id,
        adminId,
        current.status,
        status,
        notes || null
      ]
    );

    // Simpan aktivitas admin ke audit_logs.
    await client.query(
      `INSERT INTO audit_logs
       (admin_id, action, table_name, record_id, details)
       VALUES ($1, $2, 'reservations', $3, $4)`,
      [
        adminId,
        `reservation_${status}`,
        id,
        JSON.stringify({
          old_status: current.status,
          new_status: status,
          notes: notes || null
        })
      ]
    );

    await client.query('COMMIT');

    return updatedResult.rows[0];

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;

  } finally {
    client.release();
  }
}

module.exports = {
  createReservation,
  findByNim,
  findAll,
  updateStatus
};
