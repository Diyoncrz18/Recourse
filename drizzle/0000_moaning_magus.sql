CREATE TABLE "aturan_klaim" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "aturan_klaim_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"jasa_kirim" text NOT NULL,
	"jenis" text NOT NULL,
	"tenggat_hari" integer NOT NULL,
	"tenggat_hari_berasuransi" integer,
	"ambang_macet_hari" integer,
	"pengali_ongkir" integer,
	"plafon_tanpa_asuransi" integer,
	"plafon_dengan_asuransi" integer,
	"toleransi_berat_gram" integer,
	"bukti_wajib" text[] DEFAULT '{}' NOT NULL,
	"bukti_pilihan" text[] DEFAULT '{}' NOT NULL,
	"sumber" text NOT NULL,
	"url_sumber" text,
	"label_sumber" text NOT NULL,
	"dicek_pada" date,
	CONSTRAINT "aturan_klaim_jasa_kirim_jenis_unique" UNIQUE("jasa_kirim","jenis"),
	CONSTRAINT "tenggat_positif" CHECK ("aturan_klaim"."tenggat_hari" > 0),
	CONSTRAINT "ambang_sebelum_tenggat" CHECK ("aturan_klaim"."ambang_macet_hari" IS NULL OR "aturan_klaim"."ambang_macet_hari" < "aturan_klaim"."tenggat_hari"),
	CONSTRAINT "ambang_sebelum_tenggat_berasuransi" CHECK ("aturan_klaim"."tenggat_hari_berasuransi" IS NULL OR "aturan_klaim"."ambang_macet_hari" IS NULL OR "aturan_klaim"."ambang_macet_hari" < "aturan_klaim"."tenggat_hari_berasuransi")
);
--> statement-breakpoint
CREATE TABLE "bukti" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"toko_id" uuid NOT NULL,
	"nomor_pesanan" text NOT NULL,
	"jenis" text NOT NULL,
	"nama_berkas" text NOT NULL,
	"tipe_mime" text NOT NULL,
	"ukuran_byte" integer NOT NULL,
	"isi" "bytea",
	"aset_statis" text,
	"sumber" text NOT NULL,
	"catatan_periksa" jsonb,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tepat_satu_sumber_isi" CHECK (("bukti"."isi" IS NULL) <> ("bukti"."aset_statis" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "catatan_aksi" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "catatan_aksi_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"toko_id" uuid NOT NULL,
	"kasus_id" uuid NOT NULL,
	"run_id" uuid NOT NULL,
	"aksi" text NOT NULL,
	"argumen_akhir" jsonb NOT NULL,
	"keputusan" text NOT NULL,
	"diputuskan_oleh" text NOT NULL,
	"mandat_id" uuid,
	"persetujuan_id" uuid,
	"hasil" jsonb,
	"waktu" timestamp with time zone DEFAULT now() NOT NULL,
	"waktu_sim" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kasus" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"toko_id" uuid NOT NULL,
	"jenis" text NOT NULL,
	"kunci_sumber" text NOT NULL,
	"nomor_pesanan" text[] NOT NULL,
	"jasa_kirim" text NOT NULL,
	"nilai_klaim" integer,
	"rincian_nilai" jsonb,
	"waktu_acuan" timestamp with time zone NOT NULL,
	"tenggat" timestamp with time zone,
	"status" text NOT NULL,
	"id_retur_sim" text,
	"id_klaim_sim" text,
	"draf_klaim" text,
	"diajukan_pada" timestamp with time zone,
	"nilai_ditawarkan" integer,
	"ditolak_pada" timestamp with time zone,
	"nilai_kembali" integer,
	"hasil_retur" text,
	"alasan_tutup" text,
	"dibuka_pada" timestamp with time zone NOT NULL,
	"ditutup_pada" timestamp with time zone,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "kasus_toko_id_kunci_sumber_unique" UNIQUE("toko_id","kunci_sumber")
);
--> statement-breakpoint
CREATE TABLE "langkah" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "langkah_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"run_id" uuid NOT NULL,
	"nomor" integer NOT NULL,
	"jenis" text NOT NULL,
	"giliran" integer NOT NULL,
	"isi" jsonb,
	"indeks_panggilan" integer,
	"id_panggilan" text,
	"nama_alat" text,
	"argumen" jsonb,
	"status_hasil" text,
	"hasil" jsonb,
	"gerbang" jsonb,
	"meta" jsonb,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "langkah_run_id_nomor_unique" UNIQUE("run_id","nomor")
);
--> statement-breakpoint
CREATE TABLE "mandat" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"toko_id" uuid NOT NULL,
	"nomor" integer NOT NULL,
	"teks_asli" text NOT NULL,
	"jenis_kasus" text[] NOT NULL,
	"aksi_agen" text NOT NULL,
	"syarat" jsonb NOT NULL,
	"keputusan" text NOT NULL,
	"status" text NOT NULL,
	"hasil_uji" jsonb NOT NULL,
	"asal" text NOT NULL,
	"asal_persetujuan_id" uuid,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	"diaktifkan_pada" timestamp with time zone,
	"dinonaktifkan_pada" timestamp with time zone,
	CONSTRAINT "mandat_toko_id_nomor_unique" UNIQUE("toko_id","nomor")
);
--> statement-breakpoint
CREATE TABLE "persetujuan" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"toko_id" uuid NOT NULL,
	"kasus_id" uuid NOT NULL,
	"run_id" uuid NOT NULL,
	"giliran" integer NOT NULL,
	"indeks_panggilan" integer NOT NULL,
	"jenis" text NOT NULL,
	"aksi" text NOT NULL,
	"argumen" jsonb NOT NULL,
	"kartu" jsonb NOT NULL,
	"alasan_gerbang" text NOT NULL,
	"status" text NOT NULL,
	"argumen_akhir" jsonb,
	"alasan_pemilik" text,
	"pertanyaan" text,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	"diputuskan_pada" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "run" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kasus_id" uuid NOT NULL,
	"toko_id" uuid NOT NULL,
	"status" text NOT NULL,
	"alasan_akhir" text,
	"model" text NOT NULL,
	"jumlah_giliran" integer DEFAULT 0 NOT NULL,
	"galat_beruntun" integer DEFAULT 0 NOT NULL,
	"rencana" jsonb,
	"dikunci_sampai" timestamp with time zone,
	"dikunci_oleh" text,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	"diperbarui_pada" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sim_jam" (
	"sim_toko_id" uuid PRIMARY KEY NOT NULL,
	"sekarang" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sim_klaim" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sim_toko_id" uuid NOT NULL,
	"kunci_idempotensi" text NOT NULL,
	"jenis" text NOT NULL,
	"nomor_pesanan" text[] NOT NULL,
	"nilai_diminta" integer NOT NULL,
	"teks" text NOT NULL,
	"bukti" jsonb NOT NULL,
	"diajukan_pada" timestamp with time zone NOT NULL,
	"status" text NOT NULL,
	"nilai_disetujui" integer,
	"alasan_keputusan" text,
	"diputuskan_pada" timestamp with time zone,
	"status_banding" text DEFAULT 'tidak_ada' NOT NULL,
	"teks_banding" text,
	CONSTRAINT "sim_klaim_sim_toko_id_kunci_idempotensi_unique" UNIQUE("sim_toko_id","kunci_idempotensi")
);
--> statement-breakpoint
CREATE TABLE "sim_pelacakan" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "sim_pelacakan_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"sim_pesanan_id" uuid NOT NULL,
	"waktu" timestamp with time zone NOT NULL,
	"kode" text NOT NULL,
	"lokasi" text NOT NULL,
	"keterangan" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sim_pencairan" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "sim_pencairan_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"sim_toko_id" uuid NOT NULL,
	"nomor_pesanan" text,
	"jenis" text NOT NULL,
	"jumlah" integer NOT NULL,
	"keterangan" text NOT NULL,
	"dicatat_pada" timestamp with time zone NOT NULL,
	"id_klaim" uuid
);
--> statement-breakpoint
CREATE TABLE "sim_pesanan" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sim_toko_id" uuid NOT NULL,
	"nomor" text NOT NULL,
	"dibuat_pada" timestamp with time zone NOT NULL,
	"nama_produk" text NOT NULL,
	"harga_barang" integer NOT NULL,
	"ongkir" integer NOT NULL,
	"jasa_kirim" text NOT NULL,
	"berasuransi" boolean NOT NULL,
	"resi" text NOT NULL,
	"status" text NOT NULL,
	"dikirim_pada" timestamp with time zone NOT NULL,
	"estimasi_tiba" timestamp with time zone NOT NULL,
	"macet" boolean DEFAULT false NOT NULL,
	"berat_produk_gram" integer NOT NULL,
	"berat_ditagih_gram" integer NOT NULL,
	CONSTRAINT "sim_pesanan_sim_toko_id_nomor_unique" UNIQUE("sim_toko_id","nomor")
);
--> statement-breakpoint
CREATE TABLE "sim_retur" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sim_toko_id" uuid NOT NULL,
	"nomor_pesanan" text NOT NULL,
	"alasan" text NOT NULL,
	"foto" text[] NOT NULL,
	"status" text NOT NULL,
	"dibuat_pada" timestamp with time zone NOT NULL,
	"tenggat" timestamp with time zone NOT NULL,
	"ditanggapi_pada" timestamp with time zone,
	"alasan_tanggapan" text
);
--> statement-breakpoint
CREATE TABLE "sim_toko" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nama" text NOT NULL,
	"kunci_api_hash" text NOT NULL,
	"token_panel" text NOT NULL,
	"url_webhook" text NOT NULL,
	"benih" integer NOT NULL,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sim_toko_kunci_api_hash_unique" UNIQUE("kunci_api_hash"),
	CONSTRAINT "sim_toko_token_panel_unique" UNIQUE("token_panel")
);
--> statement-breakpoint
CREATE TABLE "toko" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nama" text NOT NULL,
	"jenis" text NOT NULL,
	"token_sesi" text NOT NULL,
	"kode_akses_hash" text,
	"sim_toko_id" uuid NOT NULL,
	"sim_kunci_api" text NOT NULL,
	"sim_url_panel" text NOT NULL,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	"kedaluwarsa_pada" timestamp with time zone,
	CONSTRAINT "toko_token_sesi_unique" UNIQUE("token_sesi"),
	CONSTRAINT "toko_kode_akses_hash_unique" UNIQUE("kode_akses_hash"),
	CONSTRAINT "toko_sim_toko_id_unique" UNIQUE("sim_toko_id")
);
--> statement-breakpoint
ALTER TABLE "bukti" ADD CONSTRAINT "bukti_toko_id_toko_id_fk" FOREIGN KEY ("toko_id") REFERENCES "public"."toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catatan_aksi" ADD CONSTRAINT "catatan_aksi_toko_id_toko_id_fk" FOREIGN KEY ("toko_id") REFERENCES "public"."toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catatan_aksi" ADD CONSTRAINT "catatan_aksi_kasus_id_kasus_id_fk" FOREIGN KEY ("kasus_id") REFERENCES "public"."kasus"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catatan_aksi" ADD CONSTRAINT "catatan_aksi_run_id_run_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."run"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kasus" ADD CONSTRAINT "kasus_toko_id_toko_id_fk" FOREIGN KEY ("toko_id") REFERENCES "public"."toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "langkah" ADD CONSTRAINT "langkah_run_id_run_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."run"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mandat" ADD CONSTRAINT "mandat_toko_id_toko_id_fk" FOREIGN KEY ("toko_id") REFERENCES "public"."toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "persetujuan" ADD CONSTRAINT "persetujuan_toko_id_toko_id_fk" FOREIGN KEY ("toko_id") REFERENCES "public"."toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "persetujuan" ADD CONSTRAINT "persetujuan_kasus_id_kasus_id_fk" FOREIGN KEY ("kasus_id") REFERENCES "public"."kasus"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "persetujuan" ADD CONSTRAINT "persetujuan_run_id_run_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."run"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "run" ADD CONSTRAINT "run_kasus_id_kasus_id_fk" FOREIGN KEY ("kasus_id") REFERENCES "public"."kasus"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "run" ADD CONSTRAINT "run_toko_id_toko_id_fk" FOREIGN KEY ("toko_id") REFERENCES "public"."toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sim_jam" ADD CONSTRAINT "sim_jam_sim_toko_id_sim_toko_id_fk" FOREIGN KEY ("sim_toko_id") REFERENCES "public"."sim_toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sim_klaim" ADD CONSTRAINT "sim_klaim_sim_toko_id_sim_toko_id_fk" FOREIGN KEY ("sim_toko_id") REFERENCES "public"."sim_toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sim_pelacakan" ADD CONSTRAINT "sim_pelacakan_sim_pesanan_id_sim_pesanan_id_fk" FOREIGN KEY ("sim_pesanan_id") REFERENCES "public"."sim_pesanan"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sim_pencairan" ADD CONSTRAINT "sim_pencairan_sim_toko_id_sim_toko_id_fk" FOREIGN KEY ("sim_toko_id") REFERENCES "public"."sim_toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sim_pesanan" ADD CONSTRAINT "sim_pesanan_sim_toko_id_sim_toko_id_fk" FOREIGN KEY ("sim_toko_id") REFERENCES "public"."sim_toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sim_retur" ADD CONSTRAINT "sim_retur_sim_toko_id_sim_toko_id_fk" FOREIGN KEY ("sim_toko_id") REFERENCES "public"."sim_toko"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bukti_toko_id_nomor_pesanan_index" ON "bukti" USING btree ("toko_id","nomor_pesanan");--> statement-breakpoint
CREATE INDEX "kasus_toko_id_status_index" ON "kasus" USING btree ("toko_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "satu_jawaban_per_panggilan" ON "langkah" USING btree ("run_id","giliran","indeks_panggilan") WHERE "langkah"."jenis" = 'hasil_alat';--> statement-breakpoint
CREATE INDEX "langkah_jenis_dibuat_pada_index" ON "langkah" USING btree ("jenis","dibuat_pada");--> statement-breakpoint
CREATE INDEX "mandat_toko_id_status_index" ON "mandat" USING btree ("toko_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "satu_kartu_menunggu_per_run" ON "persetujuan" USING btree ("run_id") WHERE "persetujuan"."status" = 'menunggu';--> statement-breakpoint
CREATE INDEX "persetujuan_toko_id_status_index" ON "persetujuan" USING btree ("toko_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "run_hidup_per_kasus" ON "run" USING btree ("kasus_id") WHERE "run"."status" IN ('berjalan', 'menunggu_manusia', 'menunggu_pihak_luar');--> statement-breakpoint
CREATE INDEX "run_toko_id_status_dibuat_pada_index" ON "run" USING btree ("toko_id","status","dibuat_pada");--> statement-breakpoint
CREATE INDEX "sim_pelacakan_sim_pesanan_id_waktu_index" ON "sim_pelacakan" USING btree ("sim_pesanan_id","waktu");--> statement-breakpoint
CREATE INDEX "sim_pencairan_sim_toko_id_nomor_pesanan_index" ON "sim_pencairan" USING btree ("sim_toko_id","nomor_pesanan");