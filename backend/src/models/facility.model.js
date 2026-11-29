
const pool = require('../config/db');

// ==========================================
// 1. MENAMPILKAN SEMUA FASILITAS BESERTA FOTO
// ==========================================
async function findAll({ search, type, status }) {
  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`f.facility_name ILIKE $${values.length}`);
  }

  if (type) {
    values.push(type);
    conditions.push(`f.facility_type = $${values.length}`);
  }

  if (status) {
    values.push(status);
    conditions.push(`f.availability_status = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await pool.query(
    `SELECT f.*,
      COALESCE(
        json_agg(
          json_build_object(
            'image_id', fi.image_id,
            'image_url', fi.image_url,
            'is_primary', fi.is_primary
          )
          ORDER BY fi.is_primary DESC, fi.image_id
        ) FILTER (WHERE fi.image_id IS NOT NULL),
        '[]'::json
      ) AS images
     FROM facilities f
     LEFT JOIN facility_images fi ON f.facility_id = fi.facility_id
     ${where}
     GROUP BY f.facility_id
     ORDER BY f.facility_id`,
    values
  );

  return result.rows;
}

// ==========================================
// 2. MENAMPILKAN DETAIL FASILITAS BESERTA FOTO
// ==========================================
async function findById(id) {
  const result = await pool.query(
    `SELECT f.*,
      COALESCE(
        json_agg(
          json_build_object(
            'image_id', fi.image_id,
            'image_url', fi.image_url,
            'is_primary', fi.is_primary
          )
          ORDER BY fi.is_primary DESC, fi.image_id
        ) FILTER (WHERE fi.image_id IS NOT NULL),
        '[]'::json
      ) AS images
     FROM facilities f
     LEFT JOIN facility_images fi ON f.facility_id = fi.facility_id
     WHERE f.facility_id = $1
     GROUP BY f.facility_id`,
    [id]
  );

  return result.rows[0] || null;
}

// ==========================================
// 3. MENAMBAHKAN FASILITAS
// ==========================================
async function create(data) {
  const result = await pool.query(
    `INSERT INTO facilities
      (facility_name, facility_type, category, location, quantity, capacity,
       condition_status, availability_status, description)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [
      data.facility_name,
      data.facility_type,
      data.category || null,
      data.location || null,
      data.quantity || 1,
      data.capacity || null,
      data.condition_status || 'good',
      data.availability_status || 'available',
      data.description || null
    ]
  );

  return result.rows[0];
}

// ==========================================
// 4. MEMPERBARUI DATA FASILITAS
// ==========================================
async function update(id, data) {
  const fields = [
    'facility_name',
    'facility_type',
    'category',
    'location',
    'quantity',
    'capacity',
    'condition_status',
    'availability_status',
    'description'
  ];

  const sets = [];
  const values = [];

  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      values.push(data[field]);
      sets.push(`${field} = $${values.length}`);
    }
  }

  if (!sets.length) return findById(id);

  values.push(id);

  const result = await pool.query(
    `UPDATE facilities
     SET ${sets.join(', ')}, updated_at = CURRENT_TIMESTAMP
     WHERE facility_id = $${values.length}
     RETURNING *`,
    values
  );

  return result.rows[0] || null;
}

// ==========================================
// 5. MENGHAPUS FASILITAS
// ==========================================
async function remove(id) {
  const result = await pool.query(
    `DELETE FROM facilities
     WHERE facility_id = $1
     RETURNING facility_id`,
    [id]
  );

  return result.rowCount > 0;
}

// ==========================================
// 6. MENAMBAHKAN FOTO FASILITAS
// ==========================================
async function addImage(facilityId, imageUrl, isPrimary = false) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const existing = await client.query(
      `SELECT image_id
       FROM facility_images
       WHERE facility_id = $1`,
      [facilityId]
    );

    const makePrimary = isPrimary || existing.rowCount === 0;

    if (makePrimary) {
      await client.query(
        `UPDATE facility_images
         SET is_primary = false
         WHERE facility_id = $1`,
        [facilityId]
      );
    }

    const result = await client.query(
      `INSERT INTO facility_images
        (facility_id, image_url, is_primary)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [facilityId, imageUrl, makePrimary]
    );

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

// ==========================================
// 7. MENCARI FOTO BERDASARKAN ID
// ==========================================
async function findImage(facilityId, imageId) {
  const result = await pool.query(
    `SELECT *
     FROM facility_images
     WHERE facility_id = $1 AND image_id = $2`,
    [facilityId, imageId]
  );

  return result.rows[0] || null;
}

// ==========================================
// 8. MENGGANTI FOTO
// ==========================================
async function replaceImage(facilityId, imageId, imageUrl) {
  const result = await pool.query(
    `UPDATE facility_images
     SET image_url = $3
     WHERE facility_id = $1 AND image_id = $2
     RETURNING *`,
    [facilityId, imageId, imageUrl]
  );

  return result.rows[0] || null;
}

// ==========================================
// 9. MENGHAPUS DATA FOTO
// ==========================================
async function deleteImage(facilityId, imageId) {
  const result = await pool.query(
    `DELETE FROM facility_images
     WHERE facility_id = $1 AND image_id = $2
     RETURNING *`,
    [facilityId, imageId]
  );

  return result.rows[0] || null;
}

// ==========================================
// 10. MENGHITUNG PENGGUNAAN URL FOTO
// ==========================================
async function countImageUrl(imageUrl) {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM facility_images
     WHERE image_url = $1`,
    [imageUrl]
  );

  return result.rows[0].total;
}

// ==========================================
// EXPORT FUNGSI
// ==========================================
module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  addImage,
  findImage,
  replaceImage,
  deleteImage,
  countImageUrl
};
