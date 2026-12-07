--
-- PostgreSQL database dump
--

\restrict e3hbL09hxnO5GxsNv85VZZLM4kOgHG8Z5yxRDnvVW8nu5D7lQyc6BBdspi3eWUS

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admins; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admins (
    admin_id bigint NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash text NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: admins_admin_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.admins ALTER COLUMN admin_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.admins_admin_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    log_id bigint NOT NULL,
    admin_id bigint,
    action character varying(100) NOT NULL,
    table_name character varying(100),
    record_id bigint,
    details jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: audit_logs_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.audit_logs ALTER COLUMN log_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.audit_logs_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: facilities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.facilities (
    facility_id bigint NOT NULL,
    facility_name character varying(150) NOT NULL,
    facility_type character varying(20) NOT NULL,
    category character varying(100),
    location character varying(200),
    quantity integer DEFAULT 1 NOT NULL,
    capacity integer,
    condition_status character varying(30) DEFAULT 'good'::character varying NOT NULL,
    availability_status character varying(20) DEFAULT 'available'::character varying NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT facilities_availability_status_check CHECK (((availability_status)::text = ANY ((ARRAY['available'::character varying, 'unavailable'::character varying])::text[]))),
    CONSTRAINT facilities_capacity_check CHECK (((capacity IS NULL) OR (capacity > 0))),
    CONSTRAINT facilities_condition_status_check CHECK (((condition_status)::text = ANY ((ARRAY['good'::character varying, 'damaged'::character varying, 'maintenance'::character varying])::text[]))),
    CONSTRAINT facilities_facility_type_check CHECK (((facility_type)::text = ANY ((ARRAY['room'::character varying, 'item'::character varying, 'equipment'::character varying])::text[]))),
    CONSTRAINT facilities_quantity_check CHECK ((quantity >= 0))
);


--
-- Name: facilities_facility_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.facilities ALTER COLUMN facility_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.facilities_facility_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: facility_images; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.facility_images (
    image_id bigint NOT NULL,
    facility_id bigint NOT NULL,
    image_url text NOT NULL,
    is_primary boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: facility_images_image_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.facility_images ALTER COLUMN image_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.facility_images_image_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: reservation_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reservation_items (
    reservation_item_id bigint NOT NULL,
    reservation_id bigint NOT NULL,
    facility_id bigint NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT reservation_items_quantity_check CHECK ((quantity > 0))
);


--
-- Name: reservation_items_reservation_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.reservation_items ALTER COLUMN reservation_item_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.reservation_items_reservation_item_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: reservation_status_histories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reservation_status_histories (
    history_id bigint NOT NULL,
    reservation_id bigint NOT NULL,
    admin_id bigint,
    old_status character varying(20),
    new_status character varying(20) NOT NULL,
    notes text,
    changed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT reservation_status_histories_new_status_check CHECK (((new_status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'cancelled'::character varying])::text[])))
);


--
-- Name: reservation_status_histories_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.reservation_status_histories ALTER COLUMN history_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.reservation_status_histories_history_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: reservations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reservations (
    reservation_id bigint NOT NULL,
    borrower_nim character varying(30) NOT NULL,
    borrower_name character varying(150) NOT NULL,
    borrower_phone character varying(25) NOT NULL,
    purpose text NOT NULL,
    start_time timestamp without time zone NOT NULL,
    end_time timestamp without time zone NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    admin_notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_reservation_time CHECK ((end_time > start_time)),
    CONSTRAINT reservations_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'cancelled'::character varying])::text[])))
);


--
-- Name: reservations_reservation_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.reservations ALTER COLUMN reservation_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.reservations_reservation_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: admins; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.admins (admin_id, name, email, password_hash, created_at, updated_at) FROM stdin;
1	Administrator	adminkampus@gmail.com	$2b$12$aQ.XhDRnMZqOkKQ1ShVwuOdKLTfC.IOXFXVxTok1LUly5gP4Sy3Wy	2026-10-28 21:29:19.441748	2026-10-28 21:29:19.441748
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.audit_logs (log_id, admin_id, action, table_name, record_id, details, created_at) FROM stdin;
1	1	reservation_approved	reservations	1	{"notes": "Disetujui untuk pengujian.", "new_status": "approved", "old_status": "pending"}	2026-10-28 21:37:01.572144
\.


--
-- Data for Name: facilities; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.facilities (facility_id, facility_name, facility_type, category, location, quantity, capacity, condition_status, availability_status, description, created_at, updated_at) FROM stdin;
1	Meja	item	Perlengkapan	Ruang Kelas	150	\N	good	available	Meja untuk kegiatan kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
2	Kursi	item	Perlengkapan	Ruang Kelas	150	\N	good	available	Kursi untuk kegiatan kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
3	Karpet	item	Perlengkapan	Gudang Perlengkapan	7	\N	good	available	Karpet untuk kegiatan kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
4	Tiang Bendera	item	Perlengkapan	Gudang Perlengkapan	3	\N	good	available	Tiang untuk pemasangan bendera	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
5	Bendera Merah Putih	item	Perlengkapan	Gudang Perlengkapan	1	\N	good	available	Bendera Merah Putih untuk kegiatan kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
6	Nampan	item	Perlengkapan	Gudang Perlengkapan	4	\N	good	available	Nampan untuk kebutuhan acara	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
7	Taplak Meja	item	Perlengkapan	Gudang Perlengkapan	8	\N	good	available	Taplak meja untuk kegiatan kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
8	Proyektor	equipment	Elektronik	Gudang Perlengkapan	10	\N	good	available	Proyektor untuk presentasi	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
9	Sound System	equipment	Audio	Gudang Perlengkapan	4	\N	good	available	Perangkat pengeras suara	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
10	Mic	equipment	Audio	Gudang Perlengkapan	4	\N	good	available	Mikrofon untuk kegiatan kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
11	Monitor Komputer	equipment	Komputer	Gudang Perlengkapan	40	\N	good	available	Monitor komputer inventaris laboratorium	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
12	Kamera	equipment	Multimedia	Gudang Perlengkapan	2	\N	good	available	Kamera untuk dokumentasi kegiatan	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
13	Roll Kabel	equipment	Kelistrikan	Gudang Perlengkapan	5	\N	good	available	Kabel ekstensi untuk kebutuhan listrik	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
14	Layar Proyektor	equipment	Presentasi	Gudang Perlengkapan	2	\N	good	available	Layar untuk menampilkan proyeksi presentasi	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
15	Laboratorium 1	room	Laboratorium	Ruang 2.4	1	\N	good	available	Laboratorium kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
16	Laboratorium 2	room	Laboratorium	Ruang 2.3	1	\N	good	available	Laboratorium kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
17	Ruang Kelas 1	room	Ruang Kelas	Ruang 4	1	\N	good	available	Ruang kelas kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
18	Ruang Kelas 2	room	Ruang Kelas	Ruang 2.2	1	\N	good	available	Ruang kelas kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
19	Ruang Kelas 3	room	Ruang Kelas	Ruang 3.2	1	\N	good	available	Ruang kelas kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
20	Ruang Kelas 4	room	Ruang Kelas	Ruang 3.3	1	\N	good	available	Ruang kelas kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
21	Ruang Kelas 5	room	Ruang Kelas	Ruang 3.1	1	\N	good	available	Ruang kelas kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
22	Ruang Kelas 6	room	Ruang Kelas	Ruang 2.1	1	\N	good	available	Ruang kelas kampus	2026-10-20 10:14:07.856706	2026-10-20 10:14:07.856706
\.


--
-- Data for Name: facility_images; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.facility_images (image_id, facility_id, image_url, is_primary, created_at) FROM stdin;
1	1	uploads/facilities/meja.jpg	t	2026-10-20 10:41:12.647892
2	2	uploads/facilities/kursi.jpg	t	2026-10-20 10:41:12.647892
3	3	uploads/facilities/karpet.jpg	t	2026-10-20 10:41:12.647892
4	4	uploads/facilities/tiang_bendera.jpg	t	2026-10-20 10:41:12.647892
5	5	uploads/facilities/bendera_merah_putih.jpg	t	2026-10-20 10:41:12.647892
6	6	uploads/facilities/nampan.jpg	t	2026-10-20 10:41:12.647892
7	7	uploads/facilities/taplak_meja.jpg	t	2026-10-20 10:41:12.647892
8	8	uploads/facilities/proyektor.jpg	t	2026-10-20 10:41:12.647892
9	9	uploads/facilities/sound_system.jpg	t	2026-10-20 10:41:12.647892
10	10	uploads/facilities/mic.jpg	t	2026-10-20 10:41:12.647892
11	11	uploads/facilities/monitor_komputer.jpg	t	2026-10-20 10:41:12.647892
12	12	uploads/facilities/kamera.jpg	t	2026-10-20 10:41:12.647892
13	13	uploads/facilities/roll_kabel.jpg	t	2026-10-20 10:41:12.647892
14	14	uploads/facilities/layar_proyektor.jpg	t	2026-10-20 10:41:12.647892
15	15	uploads/facilities/laboratorium.jpg	t	2026-10-20 10:41:12.647892
16	16	uploads/facilities/laboratorium.jpg	t	2026-10-20 10:41:12.647892
17	17	uploads/facilities/ruang_kelas.jpg	t	2026-10-20 10:41:12.647892
18	18	uploads/facilities/ruang_kelas.jpg	t	2026-10-20 10:41:12.647892
19	19	uploads/facilities/ruang_kelas.jpg	t	2026-10-20 10:41:12.647892
20	20	uploads/facilities/ruang_kelas.jpg	t	2026-10-20 10:41:12.647892
21	21	uploads/facilities/ruang_kelas.jpg	t	2026-10-20 10:41:12.647892
22	22	uploads/facilities/ruang_kelas.jpg	t	2026-10-20 10:41:12.647892
23	1	/uploads/facilities/1793771158294-141898903.jpg	f	2026-11-04 12:45:58.455951
\.


--
-- Data for Name: reservation_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reservation_items (reservation_item_id, reservation_id, facility_id, quantity, created_at) FROM stdin;
1	1	8	1	2026-10-28 21:05:09.122855
2	1	10	2	2026-10-28 21:05:09.122855
3	1	1	10	2026-10-28 21:05:09.122855
\.


--
-- Data for Name: reservation_status_histories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reservation_status_histories (history_id, reservation_id, admin_id, old_status, new_status, notes, changed_at) FROM stdin;
1	1	\N	\N	pending	Pengajuan peminjaman dibuat.	2026-10-28 21:05:09.122855
2	1	1	pending	approved	Disetujui untuk pengujian.	2026-10-28 21:37:01.572144
\.


--
-- Data for Name: reservations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reservations (reservation_id, borrower_nim, borrower_name, borrower_phone, purpose, start_time, end_time, status, admin_notes, created_at, updated_at) FROM stdin;
1	20230001	Mahasiswa Penguji	081234567890	Peminjaman fasilitas untuk kegiatan seminar kampus	2026-11-05 08:00:00	2026-11-05 12:00:00	approved	Disetujui untuk pengujian.	2026-10-28 21:05:09.122855	2026-10-28 21:37:01.572144
\.


--
-- Name: admins_admin_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admins_admin_id_seq', 1, true);


--
-- Name: audit_logs_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.audit_logs_log_id_seq', 1, true);


--
-- Name: facilities_facility_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.facilities_facility_id_seq', 155, true);


--
-- Name: facility_images_image_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.facility_images_image_id_seq', 23, true);


--
-- Name: reservation_items_reservation_item_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reservation_items_reservation_item_id_seq', 3, true);


--
-- Name: reservation_status_histories_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reservation_status_histories_history_id_seq', 2, true);


--
-- Name: reservations_reservation_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reservations_reservation_id_seq', 1, true);


--
-- Name: admins admins_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admins
    ADD CONSTRAINT admins_email_key UNIQUE (email);


--
-- Name: admins admins_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admins
    ADD CONSTRAINT admins_pkey PRIMARY KEY (admin_id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (log_id);


--
-- Name: facilities facilities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_pkey PRIMARY KEY (facility_id);


--
-- Name: facility_images facility_images_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facility_images
    ADD CONSTRAINT facility_images_pkey PRIMARY KEY (image_id);


--
-- Name: reservation_items reservation_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservation_items
    ADD CONSTRAINT reservation_items_pkey PRIMARY KEY (reservation_item_id);


--
-- Name: reservation_status_histories reservation_status_histories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservation_status_histories
    ADD CONSTRAINT reservation_status_histories_pkey PRIMARY KEY (history_id);


--
-- Name: reservations reservations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT reservations_pkey PRIMARY KEY (reservation_id);


--
-- Name: reservation_items uq_reservation_facility; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservation_items
    ADD CONSTRAINT uq_reservation_facility UNIQUE (reservation_id, facility_id);


--
-- Name: idx_audit_logs_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_created_at ON public.audit_logs USING btree (created_at);


--
-- Name: idx_facilities_availability; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_facilities_availability ON public.facilities USING btree (availability_status);


--
-- Name: idx_facilities_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_facilities_name ON public.facilities USING btree (facility_name);


--
-- Name: idx_facilities_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_facilities_type ON public.facilities USING btree (facility_type);


--
-- Name: idx_reservation_items_facility; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservation_items_facility ON public.reservation_items USING btree (facility_id);


--
-- Name: idx_reservations_nim; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservations_nim ON public.reservations USING btree (borrower_nim);


--
-- Name: idx_reservations_schedule; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservations_schedule ON public.reservations USING btree (start_time, end_time);


--
-- Name: idx_reservations_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reservations_status ON public.reservations USING btree (status);


--
-- Name: idx_status_histories_reservation; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_status_histories_reservation ON public.reservation_status_histories USING btree (reservation_id);


--
-- Name: audit_logs fk_audit_logs_admin; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT fk_audit_logs_admin FOREIGN KEY (admin_id) REFERENCES public.admins(admin_id) ON DELETE SET NULL;


--
-- Name: facility_images fk_facility_images_facility; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facility_images
    ADD CONSTRAINT fk_facility_images_facility FOREIGN KEY (facility_id) REFERENCES public.facilities(facility_id) ON DELETE CASCADE;


--
-- Name: reservation_items fk_reservation_items_facility; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservation_items
    ADD CONSTRAINT fk_reservation_items_facility FOREIGN KEY (facility_id) REFERENCES public.facilities(facility_id) ON DELETE RESTRICT;


--
-- Name: reservation_items fk_reservation_items_reservation; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservation_items
    ADD CONSTRAINT fk_reservation_items_reservation FOREIGN KEY (reservation_id) REFERENCES public.reservations(reservation_id) ON DELETE CASCADE;


--
-- Name: reservation_status_histories fk_status_histories_admin; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservation_status_histories
    ADD CONSTRAINT fk_status_histories_admin FOREIGN KEY (admin_id) REFERENCES public.admins(admin_id) ON DELETE SET NULL;


--
-- Name: reservation_status_histories fk_status_histories_reservation; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reservation_status_histories
    ADD CONSTRAINT fk_status_histories_reservation FOREIGN KEY (reservation_id) REFERENCES public.reservations(reservation_id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict e3hbL09hxnO5GxsNv85VZZLM4kOgHG8Z5yxRDnvVW8nu5D7lQyc6BBdspi3eWUS

