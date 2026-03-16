import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateInvoice = (booking) => {
  const doc = new jsPDF();
  
  // Company details
  doc.setFontSize(24);
  doc.setTextColor(22, 163, 74);
  doc.text('VoltRide', 20, 20);
  
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text('Electric Bike Rentals', 20, 30);
  doc.text('contact@voltride.com', 20, 36);
  doc.text('+91 12345 67890', 20, 42);
  
  // Invoice details
  doc.setFontSize(16);
  doc.text('INVOICE', 150, 20);
  
  doc.setFontSize(10);
  doc.text(`Invoice No: INV-${booking.bookingId}`, 150, 30);
  doc.text(`Date: ${new Date(booking.createdAt).toLocaleDateString()}`, 150, 36);
  
  // Customer details
  doc.setFontSize(12);
  doc.text('Bill To:', 20, 60);
  doc.setFontSize(10);
  doc.text(booking.user.name, 20, 68);
  doc.text(booking.user.email, 20, 74);
  doc.text(`Phone: ${booking.user.phone}`, 20, 80);
  
  // Booking details
  const tableData = [
    ['Bike Model', booking.bike.name],
    ['Bike Type', booking.bike.type],
    ['Start Time', new Date(booking.startTime).toLocaleString()],
    ['End Time', new Date(booking.endTime).toLocaleString()],
    ['Duration', `${booking.duration} minutes`],
    ['Distance', `${booking.distance} km`],
  ];
  
  doc.autoTable({
    startY: 100,
    head: [['Description', 'Details']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [22, 163, 74] },
  });
  
  // Charges breakdown
  const finalY = doc.lastAutoTable.finalY + 10;
  
  const charges = [
    ['Rental Charges', `₹${booking.totalAmount}`],
    ['GST (18%)', `₹${booking.totalAmount * 0.18}`],
    ['Total Amount', `₹${booking.totalAmount * 1.18}`],
  ];
  
  doc.autoTable({
    startY: finalY,
    body: charges,
    theme: 'plain',
    styles: { fontSize: 10 },
    columnStyles: { 0: { fontStyle: 'bold' }, 1: { halign: 'right' } },
  });
  
  // Payment details
  doc.setFontSize(10);
  doc.text(`Payment Method: ${booking.payment.paymentMethod}`, 20, finalY + 40);
  doc.text(`Transaction ID: ${booking.payment.transactionId || 'N/A'}`, 20, finalY + 46);
  doc.text(`Payment Status: ${booking.payment.status}`, 20, finalY + 52);
  
  // Footer
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text('Thank you for choosing VoltRide!', 105, 280, { align: 'center' });
  doc.text('This is a computer generated invoice', 105, 286, { align: 'center' });
  
  // Save PDF
  doc.save(`invoice-${booking.bookingId}.pdf`);
};

export const downloadInvoice = (booking) => {
  generateInvoice(booking);
};