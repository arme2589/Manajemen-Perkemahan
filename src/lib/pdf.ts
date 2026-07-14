import { jsPDF } from 'jspdf';
import { Peserta, Kehadiran, AnggotaPramuka, Kegiatan, AppSettings } from '../types';

// Helper to load image as base64
async function getBase64ImageFromUrl(imageUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.setAttribute('crossOrigin', 'anonymous');
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        try {
          const dataURL = canvas.toDataURL('image/png');
          resolve(dataURL);
        } catch (e) {
          reject(e);
        }
      } else {
        reject(new Error("Canvas context is null"));
      }
    };
    img.onerror = (error) => {
      reject(error);
    };
    img.src = imageUrl;
  });
}

/**
 * Generates and downloads a high-fidelity pocket-sized ID Card (A6) PDF for a Participant.
 */
export async function generateKartuAbsenPDF(peserta: Peserta, settings?: AppSettings): Promise<void> {
  const eventName = settings?.namaEvent || "Kemah Bakti & Lomba Pramuka Kwartir Bulukumpa";
  const eventLocation = settings?.lokasiEvent || "Bumi Perkemahan Bulukumpa";
  const eventOrganizer = settings?.pelaksanaEvent || "Kwartir Ranting Gerakan Pramuka Bulukumpa";

  // A6: 105mm width, 148mm height
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a6'
  });

  const w = 105;
  const h = 148;

  // 1. Draw outer background/card frame (A6 canvas with 5mm margin)
  doc.setDrawColor(6, 95, 70); // Emerald green border
  doc.setLineWidth(1.5);
  doc.roundedRect(5, 5, w - 10, h - 10, 6, 6, 'D');

  // 2. Draw Top Banner Block
  doc.setFillColor(6, 95, 70); // Emerald Green
  doc.roundedRect(8, 8, w - 16, 14, 3, 3, 'F');

  // Text inside Top Banner Block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255); // White
  doc.text('KARTU ABSENSI PRAMUKA', w / 2, 14, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text(eventName.toUpperCase(), w / 2, 18.5, { align: 'center', maxWidth: w - 20 });

  // 3. Pangkalan Name (Large, bold, dark grey)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(17, 24, 39); // Darkest grey
  // Word wrap if too long
  doc.text(peserta.namaPangkalan.toUpperCase(), w / 2, 31, { align: 'center', maxWidth: w - 20 });

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(107, 114, 128); // Grey
  doc.text(eventOrganizer.toUpperCase(), w / 2, 36.5, { align: 'center', maxWidth: w - 16 });

  // 4. QR Code Box
  const qrBoxX = (w - 46) / 2;
  const qrBoxY = 42;
  const qrBoxW = 46;
  const qrBoxH = 46;

  // Draw light grey box for QR
  doc.setFillColor(249, 250, 251);
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.5);
  doc.roundedRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH, 4, 4, 'FD');

  // Load and Add QR Code Image
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(peserta.idPeserta)}`;
  try {
    const base64Img = await getBase64ImageFromUrl(qrUrl);
    // Draw QR image slightly smaller than box to have padding
    doc.addImage(base64Img, 'PNG', qrBoxX + 3, qrBoxY + 3, qrBoxW - 6, qrBoxH - 6);
  } catch (error) {
    console.error("Gagal memuat QR Code ke PDF, menggambar placeholder:", error);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(156, 163, 175);
    doc.text('[QR Code]', w / 2, qrBoxY + (qrBoxH / 2) + 2, { align: 'center' });
  }

  // 5. Participant Info Table Grid
  const gridY = 94;
  const gridW = w - 18;
  const gridX = 9;

  // Draw light gray info background
  doc.setFillColor(243, 244, 246);
  doc.roundedRect(gridX, gridY, gridW, 30, 4, 4, 'F');

  // Table rows
  doc.setFontSize(8.5);
  
  // Row 1: ID Peserta
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128);
  doc.text('ID PESERTA:', gridX + 4, gridY + 7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(6, 95, 70); // Emerald
  doc.text(peserta.idPeserta, gridX + gridW - 4, gridY + 7, { align: 'right' });

  // Line separator
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.3);
  doc.line(gridX + 4, gridY + 11, gridX + gridW - 4, gridY + 11);

  // Row 2: Regu/Kategori
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128);
  doc.text('KATEGORI:', gridX + 4, gridY + 16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(17, 24, 39);
  doc.text(peserta.jenisKelamin === 'Putra' ? 'Putra (Pa)' : 'Putri (Pi)', gridX + gridW - 4, gridY + 16, { align: 'right' });

  // Line separator
  doc.line(gridX + 4, gridY + 20, gridX + gridW - 4, gridY + 20);

  // Row 3: Tingkatan
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128);
  doc.text('TINGKATAN:', gridX + 4, gridY + 25);
  doc.setFont('helvetica', 'bold');
  doc.text(peserta.tingkatan || 'Penggalang (SD/MI)', gridX + gridW - 4, gridY + 25, { align: 'right' });

  // 6. Footer Terms Notice
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6.5);
  doc.setTextColor(156, 163, 175);
  const footerText = 'Gunakan kode QR ini untuk melakukan scan absensi kehadiran pada setiap kegiatan perkemahan.';
  doc.text(footerText, w / 2, 134, { align: 'center', maxWidth: w - 24 });

  // Save the PDF
  doc.save(`Kartu_Absen_${peserta.namaPangkalan.replace(/\s+/g, '_')}_${peserta.idPeserta}.pdf`);
}

/**
 * Generates and downloads a clean, professional multi-page A4 PDF report of attendance.
 */
export function generateLaporanPDF(
  data: Kehadiran[],
  filters: { kegiatan: string; pangkalan: string; kategori: string },
  settings?: AppSettings
): void {
  const eventName = settings?.namaEvent || "Kemah Bakti & Lomba Pramuka Kwartir Bulukumpa";
  const eventLocation = settings?.lokasiEvent || "Bumi Perkemahan Bulukumpa";
  const eventOrganizer = settings?.pelaksanaEvent || "Kwartir Ranting Gerakan Pramuka Bulukumpa";

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const w = 210;
  const h = 297;

  // Reusable header function
  const drawHeader = (pageNumber: number) => {
    // Elegant emerald/gold line decoration at top
    doc.setDrawColor(6, 95, 70); // Emerald Green
    doc.setLineWidth(1);
    doc.line(12, 10, w - 12, 10);
    doc.setLineWidth(0.3);
    doc.line(12, 11.5, w - 12, 11.5);

    // Title Block
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text('LAPORAN KEHADIRAN & REKAP ABSENSI', w / 2, 19, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(55, 65, 81);
    doc.text(eventName.toUpperCase(), w / 2, 24, { align: 'center', maxWidth: w - 24 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    const printedAt = new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'medium' });
    doc.text(`Pelaksana: ${eventOrganizer} | Lokasi: ${eventLocation} | Dicetak pada: ${printedAt} WITA`, w / 2, 28.5, { align: 'center', maxWidth: w - 24 });

    // Page number
    doc.text(`Halaman ${pageNumber}`, w - 12, 28.5, { align: 'right' });

    // Line below header
    doc.setDrawColor(209, 213, 219);
    doc.setLineWidth(0.5);
    doc.line(12, 31, w - 12, 31);
  };

  let pageNum = 1;
  drawHeader(pageNum);

  // 1. Draw Filter & Summary Box (Only on page 1)
  doc.setFillColor(243, 244, 246);
  doc.roundedRect(12, 34, w - 24, 18, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(55, 65, 81);

  doc.text(`Filter Kegiatan: ${filters.kegiatan}`, 16, 40);
  doc.text(`Filter Pangkalan: ${filters.pangkalan}`, 16, 47);
  doc.text(`Kategori Regu: ${filters.kategori}`, 105, 40);
  doc.text(`Total Kehadiran: ${data.length} Absensi`, 105, 47);

  // 2. Table Render Settings
  let y = 58;
  const colX = [12, 44, 64, 104, 120, 164, 180];
  const colW = [32, 20, 40, 16, 44, 16, 18];
  const headers = ['Waktu Log', 'ID Peserta', 'Pangkalan', 'Kategori', 'Kegiatan', 'Status', 'Petugas'];

  const drawTableHeader = (currentY: number) => {
    doc.setFillColor(6, 95, 70); // Emerald Green
    doc.roundedRect(12, currentY, w - 24, 7, 1, 1, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);

    headers.forEach((h, index) => {
      if (index === 5) {
        doc.text(h, colX[index] + colW[index] / 2, currentY + 4.8, { align: 'center' });
      } else {
        doc.text(h, colX[index] + 2, currentY + 4.8);
      }
    });
  };

  drawTableHeader(y);
  y += 7;

  // 3. Render Table Rows
  doc.setFontSize(7.5);
  doc.setTextColor(31, 41, 55);

  if (data.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(156, 163, 175);
    doc.text('Tidak ada riwayat log absensi sesuai filter...', w / 2, y + 10, { align: 'center' });
    y += 18;
  } else {
    data.forEach((log, i) => {
      // Check if we need to paginate
      if (y > 260) {
        doc.addPage();
        pageNum++;
        drawHeader(pageNum);
        y = 35; // Position on new page
        drawTableHeader(y);
        y += 7;
        doc.setFontSize(7.5);
        doc.setTextColor(31, 41, 55);
      }

      // Draw subtle row background for alternating rows
      if (i % 2 === 1) {
        doc.setFillColor(249, 250, 251);
        doc.rect(12, y, w - 24, 6.5, 'F');
      }

      // Draw horizontal line separator
      doc.setDrawColor(229, 231, 235);
      doc.setLineWidth(0.2);
      doc.line(12, y + 6.5, w - 12, y + 6.5);

      // Write text columns
      doc.setFont('helvetica', 'normal');
      doc.text(`${log.tanggal} - ${log.jam}`, colX[0] + 2, y + 4.5);
      
      doc.setFont('helvetica', 'bold');
      doc.text(log.idPeserta, colX[1] + 2, y + 4.5);
      
      doc.text(log.namaPangkalan, colX[2] + 2, y + 4.5, { maxWidth: colW[2] - 3 });

      doc.setFont('helvetica', 'normal');
      doc.text(log.jenisKelamin === 'Putra' ? 'Putra' : 'Putri', colX[3] + 2, y + 4.5);
      
      doc.setFont('helvetica', 'semibold');
      doc.text(log.namaKegiatan, colX[4] + 2, y + 4.5, { maxWidth: colW[4] - 3 });
      
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(5, 150, 105); // emerald color for checkmark
      doc.text('Hadir', colX[5] + colW[5] / 2, y + 4.5, { align: 'center' });
      
      doc.setTextColor(31, 41, 55); // Reset text color
      doc.setFont('helvetica', 'normal');
      doc.text(log.petugas || '-', colX[6] + 2, y + 4.5, { maxWidth: colW[6] - 2 });

      y += 6.5;
    });
  }

  // 4. Signatures (Mengetahui)
  if (y > 230) {
    doc.addPage();
    pageNum++;
    drawHeader(pageNum);
    y = 35;
  }

  y += 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(31, 41, 55);

  // Left Signature
  doc.text('Mengetahui,', 30, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Ketua Panitia Pelaksana', 30, y + 4.5);
  doc.line(30, y + 26, 75, y + 26); // underline for name
  doc.setFont('helvetica', 'normal');
  doc.text('Panitia Pelaksana', 30, y + 30);

  // Right Signature
  const formattedDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  doc.text(`Bulukumpa, ${formattedDate}`, w - 75, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Koordinator Humas & Dokumentasi', w - 75, y + 4.5);
  doc.line(w - 75, y + 26, w - 20, y + 26); // underline for name
  doc.setFont('helvetica', 'normal');
  doc.text('Panitia Humas', w - 75, y + 30);

  // 5. Finalize document
  doc.save(`Laporan_Absensi_Kwartir_Bulukumpa_${filters.kegiatan.replace(/\s+/g, '_')}.pdf`);
}

/**
 * Generates an A4 PDF consisting of 4 ID Cards per page for both Pembina and Peserta (members).
 */
export async function generateBulkIdCardsPDF(
  pangkalanName: string,
  idPeserta: string, // Pangkalan code e.g. PKG-123
  pembina: { nama: string; hp: string } | null,
  anggotaList: AnggotaPramuka[],
  jenisKelamin: 'Putra' | 'Putri',
  settings?: AppSettings
): Promise<void> {
  const eventName = settings?.namaEvent || "Kemah Bakti & Lomba Pramuka Kwartir Bulukumpa";
  const eventLocation = settings?.lokasiEvent || "Bumi Perkemahan Bulukumpa";
  const eventOrganizer = settings?.pelaksanaEvent || "Kwartir Ranting Gerakan Pramuka Bulukumpa";

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const w = 210;
  const h = 297;

  // Build a list of all cards to render
  const cards: Array<{
    type: 'Pembina' | 'Peserta';
    nama: string;
    subValue1: string; // Phone for Pembina, Tempat Lahir for Peserta
    subValue2: string; // Empty for Pembina, Tanggal Lahir for Peserta
  }> = [];

  // Add Pembina if exists
  if (pembina && pembina.nama.trim() !== '') {
    cards.push({
      type: 'Pembina',
      nama: pembina.nama,
      subValue1: pembina.hp || '-',
      subValue2: 'Pembina Pendamping'
    });
  }

  // Add all members
  anggotaList.forEach((ang) => {
    cards.push({
      type: 'Peserta',
      nama: ang.nama,
      subValue1: ang.tempatLahir,
      subValue2: ang.tanggalLahir
    });
  });

  if (cards.length === 0) {
    throw new Error("Tidak ada data Pembina atau Anggota Pramuka untuk dicetak!");
  }

  // Pre-load the single pangkalan QR code (barcode equivalent for scanning)
  let pangkalanQrBase64 = '';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(idPeserta)}`;
  try {
    pangkalanQrBase64 = await getBase64ImageFromUrl(qrUrl);
  } catch (err) {
    console.error(`Gagal mengambil QR untuk pangkalan ${idPeserta}`, err);
  }

  // Render each card in a 2x2 grid on A4
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const pageNum = Math.floor(i / 4);
    const pos = i % 4; // 0, 1, 2, 3 inside the page

    // If we've advanced to a new page, add a page
    if (pos === 0 && pageNum > 0) {
      doc.addPage();
    }

    // Grid coordinates
    const col = pos % 2; // 0 or 1
    const row = Math.floor(pos / 2); // 0 or 1

    const cardX = 10 + col * 100; // Col 0 is 10mm, Col 1 is 110mm
    const cardY = 15 + row * 135; // Row 0 is 15mm, Row 1 is 150mm
    const cardW = 90;
    const cardH = 125;

    // 1. Card container background with subtle gray/gold shadow border
    doc.setDrawColor(220, 225, 230);
    doc.setLineWidth(0.4);
    doc.setFillColor(252, 253, 252);
    doc.roundedRect(cardX, cardY, cardW, cardH, 5, 5, 'FD');

    // Solid inner border with color according to type
    if (card.type === 'Pembina') {
      doc.setDrawColor(180, 83, 9); // Amber-gold for Pembina
    } else {
      doc.setDrawColor(6, 95, 70); // Emerald green for Peserta
    }
    doc.setLineWidth(1.2);
    doc.roundedRect(cardX + 2, cardY + 2, cardW - 4, cardH - 4, 4, 4, 'D');

    // 2. Header Banner Block
    if (card.type === 'Pembina') {
      doc.setFillColor(180, 83, 9); // Dark Gold / Amber
    } else {
      doc.setFillColor(6, 95, 70); // Emerald Green
    }
    doc.roundedRect(cardX + 3.5, cardY + 3.5, cardW - 7, 14, 2, 2, 'F');

    // Header Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text(eventName.toUpperCase(), cardX + (cardW / 2), cardY + 8, { align: 'center', maxWidth: cardW - 10 });
    doc.setFontSize(6);
    doc.setFont('helvetica', 'normal');
    doc.text(eventOrganizer.toUpperCase(), cardX + (cardW / 2), cardY + 13, { align: 'center', maxWidth: cardW - 10 });

    // 3. Card Subtitle Label (e.g., PEMBINA PENDAMPING vs PESERTA PERKEMAHAN)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    if (card.type === 'Pembina') {
      doc.setTextColor(180, 83, 9);
      doc.text('PEMBINA PENDAMPING', cardX + (cardW / 2), cardY + 23, { align: 'center' });
    } else {
      doc.setTextColor(6, 95, 70);
      doc.text('KARTU PESERTA PERKEMAHAN', cardX + (cardW / 2), cardY + 23, { align: 'center' });
    }

    // 4. School/Pangkalan name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(17, 24, 39);
    doc.text(pangkalanName.toUpperCase(), cardX + (cardW / 2), cardY + 28, { align: 'center', maxWidth: cardW - 10 });

    // Under Pangkalan Name: Tuliskan Putra atau Putri
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    if (jenisKelamin === 'Putri') {
      doc.setTextColor(190, 24, 74); // Rose/pinkish tone for Putri
      doc.text('PUTRI', cardX + (cardW / 2), cardY + 34, { align: 'center' });
    } else {
      doc.setTextColor(30, 64, 175); // Blue tone for Putra
      doc.text('PUTRA', cardX + (cardW / 2), cardY + 34, { align: 'center' });
    }

    // Tiny separator line
    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.3);
    doc.line(cardX + 15, cardY + 37, cardX + cardW - 15, cardY + 37);

    // 5. Centered QR Code (Uses pangkalan's common code/barcode for checking in)
    const qrW = 28;
    const qrH = 28;
    const qrX = cardX + (cardW - qrW) / 2;
    const qrY = cardY + 41;

    // QR container box
    doc.setFillColor(249, 250, 251);
    doc.setDrawColor(229, 231, 235);
    doc.roundedRect(qrX - 2, qrY - 2, qrW + 4, qrH + 4, 2, 2, 'FD');

    // Draw pre-loaded QR code
    if (pangkalanQrBase64) {
      doc.addImage(pangkalanQrBase64, 'PNG', qrX, qrY, qrW, qrH);
    } else {
      // Fallback
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(6);
      doc.setTextColor(156, 163, 175);
      doc.text('[QR Code]', cardX + (cardW / 2), qrY + (qrH / 2) + 1, { align: 'center' });
    }

    // 6. User Info Box at Bottom (Only contains Nama Lengkap)
    const infoY = cardY + 76;
    const infoH = 43;
    doc.setFillColor(243, 244, 246);
    doc.roundedRect(cardX + 6, infoY, cardW - 12, infoH, 3, 3, 'F');

    // Draw Details inside Info Box
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    doc.text('NAMA LENGKAP', cardX + (cardW / 2), infoY + 8, { align: 'center' });
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(17, 24, 39);

    const nameLines = doc.splitTextToSize(card.nama.toUpperCase(), cardW - 18);
    // Center lines vertically inside the remaining part of the box
    let currentY = infoY + 17;
    if (nameLines.length === 1) {
      currentY = infoY + 23;
    } else if (nameLines.length === 2) {
      currentY = infoY + 20;
    }

    nameLines.forEach((line: string) => {
      doc.text(line, cardX + (cardW / 2), currentY, { align: 'center' });
      currentY += 5.5;
    });

    // Tiny card index marker for page alignment
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5);
    doc.setTextColor(156, 163, 175);
    doc.text(`Card ${i + 1}/${cards.length}`, cardX + cardW - 12, cardY + cardH - 3.5);
  }

  // Save the complete document
  doc.save(`ID_Cards_${pangkalanName.replace(/\s+/g, '_')}.pdf`);
}

/**
 * Generates and downloads a clean, professional A4 PDF report of the Camping Schedule.
 */
export function generateJadwalKegiatanPDF(
  data: Kegiatan[],
  filterLevel: string,
  settings?: AppSettings
): void {
  const eventName = settings?.namaEvent || "Kemah Bakti & Lomba Pramuka Kwartir Bulukumpa";
  const eventLocation = settings?.lokasiEvent || "Bumi Perkemahan Bulukumpa";
  const eventOrganizer = settings?.pelaksanaEvent || "Kwartir Ranting Gerakan Pramuka Bulukumpa";

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const w = 210;
  const h = 297;

  // Reusable header function
  const drawHeader = (pageNumber: number) => {
    // Elegant emerald/gold line decoration at top
    doc.setDrawColor(6, 95, 70); // Emerald Green
    doc.setLineWidth(1);
    doc.line(12, 10, w - 12, 10);
    doc.setLineWidth(0.3);
    doc.line(12, 11.5, w - 12, 11.5);

    // Title Block
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text('JADWAL AGENDA & RUNDOWN PERKEMAHAN', w / 2, 19, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(55, 65, 81);
    doc.text(eventName.toUpperCase(), w / 2, 24, { align: 'center', maxWidth: w - 24 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    const printedAt = new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'medium' });
    doc.text(`Pelaksana: ${eventOrganizer} | Lokasi: ${eventLocation} | Dicetak pada: ${printedAt} WITA`, w / 2, 28.5, { align: 'center', maxWidth: w - 24 });

    // Page number
    doc.text(`Halaman ${pageNumber}`, w - 12, 28.5, { align: 'right' });

    // Line below header
    doc.setDrawColor(209, 213, 219);
    doc.setLineWidth(0.5);
    doc.line(12, 31, w - 12, 31);
  };

  let pageNum = 1;
  drawHeader(pageNum);

  // 1. Summary Box
  doc.setFillColor(243, 244, 246);
  doc.roundedRect(12, 34, w - 24, 15, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(55, 65, 81);

  doc.text(`Tingkatan / Sasaran: ${filterLevel === 'Semua' ? 'Semua Tingkatan' : filterLevel}`, 16, 40);
  doc.text(`Jumlah Agenda / Kegiatan: ${data.length} Kegiatan`, 16, 45);

  // 2. Table Header
  let y = 55;
  const colX = [12, 25, 60, 90, 140, 180];
  const colW = [13, 35, 30, 50, 40, 18];
  const headers = ['No.', 'Hari, Tanggal', 'Waktu (WITA)', 'Nama Kegiatan', 'Sasaran Tingkatan', 'Lokasi'];

  const drawTableHeader = (currentY: number) => {
    doc.setFillColor(6, 95, 70); // Emerald Green
    doc.roundedRect(12, currentY, w - 24, 8, 1, 1, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);

    headers.forEach((hdr, index) => {
      doc.text(hdr, colX[index] + 2, currentY + 5.5);
    });
  };

  drawTableHeader(y);
  y += 8;

  // 3. Render rows
  doc.setFontSize(8);
  doc.setTextColor(31, 41, 55);

  if (data.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(156, 163, 175);
    doc.text('Tidak ada jadwal agenda kegiatan perkemahan...', w / 2, y + 10, { align: 'center' });
    y += 18;
  } else {
    data.forEach((keg, i) => {
      // Check if we need to paginate
      if (y > 255) {
        doc.addPage();
        pageNum++;
        drawHeader(pageNum);
        y = 35; // Position on new page
        drawTableHeader(y);
        y += 8;
        doc.setFontSize(8);
        doc.setTextColor(31, 41, 55);
      }

      // Alternating row backgrounds
      if (i % 2 === 1) {
        doc.setFillColor(249, 250, 251);
        doc.rect(12, y, w - 24, 8, 'F');
      }

      // Draw horizontal separator line
      doc.setDrawColor(229, 231, 235);
      doc.setLineWidth(0.2);
      doc.line(12, y + 8, w - 12, y + 8);

      // Columns
      doc.setFont('helvetica', 'bold');
      doc.text(`#${keg.urutan}`, colX[0] + 2, y + 5.5);

      doc.setFont('helvetica', 'normal');
      doc.text(`${keg.hari}, ${keg.tanggal || '-'}`, colX[1] + 2, y + 5.5);

      doc.setFont('helvetica', 'semibold');
      doc.text(`${keg.jamMulai || ''} - ${keg.jamSelesai || ''}`, colX[2] + 2, y + 5.5);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(6, 95, 70); // Emerald accent for name
      doc.text(keg.namaKegiatan, colX[3] + 2, y + 5.5, { maxWidth: colW[3] - 2 });
      doc.setTextColor(31, 41, 55); // Reset

      doc.setFont('helvetica', 'normal');
      const targetText = keg.tingkatan && keg.tingkatan.length > 0 
        ? keg.tingkatan.map(t => t.split(' ')[0]).join(', ') // Shorten names for table
        : 'Semua';
      doc.text(targetText, colX[4] + 2, y + 5.5, { maxWidth: colW[4] - 2 });

      doc.text(keg.lokasi || '-', colX[5] + 2, y + 5.5, { maxWidth: colW[5] - 2 });

      y += 8;
    });
  }

  // Signatures
  if (y > 230) {
    doc.addPage();
    pageNum++;
    drawHeader(pageNum);
    y = 35;
  }

  y += 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(31, 41, 55);

  // Left Signature
  doc.text('Mengetahui,', 30, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Ketua Panitia Pelaksana', 30, y + 4.5);
  doc.line(30, y + 26, 75, y + 26); // underline for name
  doc.setFont('helvetica', 'normal');
  doc.text('Panitia Pelaksana', 30, y + 30);

  // Right Signature
  const formattedDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  doc.text(`Bulukumpa, ${formattedDate}`, w - 75, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Koordinator Lapangan & Acara', w - 75, y + 4.5);
  doc.line(w - 75, y + 26, w - 20, y + 26); // underline for name
  doc.setFont('helvetica', 'normal');
  doc.text('Sekretariat Panitia', w - 75, y + 30);

  doc.save(`Jadwal_Kegiatan_Bulukumpa_${filterLevel.replace(/\s+/g, '_')}.pdf`);
}
