const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

/**
 * Generates a PDF document for a product and pipes it to the response stream.
 * @param {Object} product - The product database model instance containing brands and seller.
 * @param {Object} writeStream - The target writable stream (Express response).
 */
const generateProductPDF = (product, writeStream) => {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  // Pipe the document to response
  doc.pipe(writeStream);

  // Colors Palette
  const primaryColor = '#1A365D'; // Deep Blue
  const secondaryColor = '#4A5568'; // Slate Grey
  const textColor = '#2D3748'; // Charcoal Text
  const lightBg = '#EDF2F7'; // Off-white/Light grey

  // Header Banner
  doc.rect(0, 0, 595.28, 100).fill(primaryColor);
  
  // Header Text
  doc.fillColor('#FFFFFF')
     .font('Helvetica-Bold')
     .fontSize(22)
     .text('PRODUCT SPECIFICATION REPORT', 50, 35);

  doc.fontSize(10)
     .font('Helvetica')
     .text(`Generated: ${new Date().toLocaleDateString()}`, 50, 65, { align: 'left' });

  // Move cursor past the banner
  doc.y = 130;

  // Seller Information Section
  doc.fillColor(primaryColor).font('Helvetica-Bold').fontSize(14).text('Seller Details', 50, doc.y);
  doc.strokeColor(lightBg).lineWidth(1).moveTo(50, doc.y + 5).lineTo(545, doc.y + 5).stroke();
  doc.y += 15;

  doc.fillColor(textColor).font('Helvetica').fontSize(11);
  doc.text(`Name: ${product.seller ? product.seller.name : 'Unknown Seller'}`);
  doc.text(`Email: ${product.seller ? product.seller.email : 'N/A'}`);
  doc.moveDown(1.5);

  // Product Core Specifications Card
  const productCardY = doc.y;
  doc.rect(50, productCardY, 495, 80).fill(lightBg);
  
  doc.fillColor(primaryColor).font('Helvetica-Bold').fontSize(12).text('Product Name:', 65, productCardY + 15);
  doc.fillColor(textColor).font('Helvetica-Bold').fontSize(12).text(product.name, 160, productCardY + 15);

  doc.fillColor(primaryColor).font('Helvetica-Bold').fontSize(11).text('Description:', 65, productCardY + 40);
  doc.fillColor(textColor).font('Helvetica').fontSize(10).text(product.description || 'No description provided.', 160, productCardY + 40, { width: 370 });

  doc.y = productCardY + 105;

  // Brand Grid Header
  doc.fillColor(primaryColor).font('Helvetica-Bold').fontSize(14).text('Brand Options', 50, doc.y);
  doc.strokeColor(lightBg).lineWidth(1).moveTo(50, doc.y + 5).lineTo(545, doc.y + 5).stroke();
  doc.y += 20;

  const brands = product.brands || [];
  let totalPrice = 0;

  // Print brand cards
  brands.forEach((brand, idx) => {
    const brandPrice = parseFloat(brand.price) || 0;
    totalPrice += brandPrice;

    // Check if drawing next item will overflow the page (threshold at 720 points)
    if (doc.y > 680) {
      doc.addPage();
      doc.y = 50; // top margin for new page
    }

    const startY = doc.y;

    // Outer border for brand row
    doc.rect(50, startY, 495, 70).strokeColor(lightBg).lineWidth(1).stroke();

    // Image section
    const imageX = 60;
    const imageY = startY + 10;
    const imageWidth = 50;
    const imageHeight = 50;
    let imageDrawn = false;

    if (brand.image) {
      const imgPath = path.join(__dirname, '..', '..', 'uploads', brand.image);
      if (fs.existsSync(imgPath)) {
        try {
          doc.image(imgPath, imageX, imageY, { width: imageWidth, height: imageHeight });
          imageDrawn = true;
        } catch (e) {
          // Fallback if image load fails
        }
      }
    }

    if (!imageDrawn) {
      // Draw placeholder if no image exists or load failed
      doc.rect(imageX, imageY, imageWidth, imageHeight).fillAndStroke('#E2E8F0', '#CBD5E0');
      doc.fillColor(secondaryColor).font('Helvetica-Bold').fontSize(8).text('No Image', imageX + 5, imageY + 20, { width: 40, align: 'center' });
    }

    // Brand fields text
    doc.fillColor(textColor).font('Helvetica-Bold').fontSize(12).text(brand.name, 130, startY + 15);
    doc.fillColor(secondaryColor).font('Helvetica').fontSize(10).text(brand.detail || 'No details available.', 130, startY + 35, { width: 280 });
    
    // Price text aligned to the right
    doc.fillColor(primaryColor).font('Helvetica-Bold').fontSize(12).text(`Price: INR ${brandPrice.toFixed(2)}`, 410, startY + 25, { width: 120, align: 'right' });

    // Spacer between items
    doc.y = startY + 80;
  });

  // Calculate & Display Grand Total
  if (doc.y > 700) {
    doc.addPage();
    doc.y = 50;
  }

  const totalY = doc.y + 10;
  doc.rect(50, totalY, 495, 40).fill(primaryColor);
  doc.fillColor('#FFFFFF')
     .font('Helvetica-Bold')
     .fontSize(13)
     .text('GRAND TOTAL PRICE (ALL BRANDS)', 65, totalY + 15);
  doc.text(`INR ${totalPrice.toFixed(2)}`, 410, totalY + 15, { width: 120, align: 'right' });

  // Document Footer
  doc.fillColor(secondaryColor)
     .font('Helvetica')
     .fontSize(8)
     .text('Prominno Labs Assignment - Confidential', 50, 780, { align: 'center' });

  // Finalize PDF
  doc.end();
};

module.exports = {
  generateProductPDF
};
