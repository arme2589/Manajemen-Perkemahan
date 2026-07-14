/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Peserta {
  idPeserta: string;
  namaPangkalan: string;
  jenisKelamin: 'Putra' | 'Putri';
  kodeQr: string;
  tanggalDaftar: string;
  statusAktif: boolean;
  tingkatan?: 'Penggalang SD (SD/MI)' | 'Penggalang SMP (SMP/MTs)' | 'Penegak (SMA/MA/SMK)';
}

export interface Kegiatan {
  idKegiatan: string;
  namaKegiatan: string;
  hari: string;
  tanggal: string;
  jamMulai: string;
  jamSelesai: string;
  lokasi: string;
  status: 'Aktif' | 'Selesai';
  urutan: number;
  tingkatan?: ('Penggalang SD (SD/MI)' | 'Penggalang SMP (SMP/MTs)' | 'Penegak (SMA/MA/SMK)')[];
}

export interface Kehadiran {
  id: string; // Internal identifier for state tracking
  tanggal: string;
  jam: string;
  idPeserta: string;
  namaPangkalan: string;
  jenisKelamin: 'Putra' | 'Putri';
  idKegiatan: string;
  namaKegiatan: string;
  statusHadir: 'Hadir';
  petugas: string;
}

export interface AnggotaPramuka {
  id: string;
  nama: string;
  tempatLahir: string;
  tanggalLahir: string;
}

export interface PangkalanDetail {
  idPeserta: string;
  namaPembina: string;
  hpPembina: string;
  anggota: AnggotaPramuka[];
}

export interface Admin {
  username: string;
  password?: string; // Kept secure, omitted in some listings
  nama: string;
  level: 'Super Admin' | 'Panitia';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  pengguna: string;
  aktivitas: string;
  detail: string;
}

export interface AppSettings {
  namaEvent: string;
  kwartir: string;
  darkTheme: boolean;
  autoRefreshInterval: number; // in seconds
  soundEnabled: boolean;
  speechEnabled: boolean;
  batchScanDelay: number; // in milliseconds
  lokasiEvent?: string;
  pelaksanaEvent?: string;
  gasUrl?: string;
}

export interface Pengumuman {
  id: string;
  judul: string;
  konten: string;
  tanggal: string; // "YYYY-MM-DD"
  jam: string;     // "HH:MM"
  tingkatanTarget: 'Semua' | 'Penggalang SD (SD/MI)' | 'Penggalang SMP (SMP/MTs)' | 'Penegak (SMA/MA/SMK)';
  statusAktif: boolean;
  dibuatOleh: string; // Admin's nama or username
}

export interface DokumenKegiatan {
  id: string;
  judul: string;
  linkDrive: string;
  tingkatan: 'Semua' | 'Penggalang SD (SD/MI)' | 'Penggalang SMP (SMP/MTs)' | 'Penegak (SMA/MA/SMK)';
  tanggalUpload: string;
}

