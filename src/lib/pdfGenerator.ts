import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Report } from "@/types";

const YAAMUR_PRIMARY: [number, number, number] = [27, 94, 32]; // Dark green
const YAAMUR_SECONDARY: [number, number, number] = [230, 234, 224]; // Light gray
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 15;

const ASSOCIATION_CONTACT = {
  website: "www.yaamur.org.sa",
  email: "info@yaamur.org.sa",
  phone: "+966 12 345 6789",
  social: "@YaamurKSA",
  logo: "/yaamur-logo.png"
};

const addHeader = (doc: jsPDF) => {
  doc.setFillColor(...YAAMUR_PRIMARY);
  doc.rect(0, 0, PAGE_WIDTH, 25, "F");
  
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("جمعية يعمر الخيرية", PAGE_WIDTH - MARGIN, 15, { align: "right" });
};

const addFooter = (doc: jsPDF) => {
  const footerY = PAGE_HEIGHT - 12;
  
  doc.setFillColor(...YAAMUR_SECONDARY);
  doc.rect(0, PAGE_HEIGHT - 20, PAGE_WIDTH, 20, "F");
  
  doc.setFontSize(8);
  doc.setTextColor(60, 60, 60);
  
  const footerText = `${ASSOCIATION_CONTACT.website} | ${ASSOCIATION_CONTACT.email} | ${ASSOCIATION_CONTACT.phone} | ${ASSOCIATION_CONTACT.social}`;
  doc.text(footerText, PAGE_WIDTH / 2, footerY, { align: "center" });
};

const addCoverPage = (doc: jsPDF, report: Report) => {
  addHeader(doc);
  
  doc.setFontSize(28);
  doc.setTextColor(...YAAMUR_PRIMARY);
  doc.text("تقرير زيارة ميدانية", PAGE_WIDTH / 2, 50, { align: "center" });
  
  doc.setDrawColor(...YAAMUR_PRIMARY);
  doc.setLineWidth(1);
  doc.line(MARGIN, 60, PAGE_WIDTH - MARGIN, 60);
  
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text(report.mosques.name || "مسجد غير محدد", PAGE_WIDTH / 2, 75, { align: "center" });
  
  doc.setFontSize(14);
  doc.setTextColor(100, 100, 100);
  doc.text(
    `${report.mosques.district || ""}، ${report.mosques.city || ""}`,
    PAGE_WIDTH / 2,
    85,
    { align: "center" }
  );
  
  if (report.mosques.main_photo_url) {
    try {
      const imgWidth = 100;
      const imgHeight = 100;
      const imgX = (PAGE_WIDTH - imgWidth) / 2;
      const imgY = 100;
      
      doc.addImage(
        report.mosques.main_photo_url,
        "JPEG",
        imgX,
        imgY,
        imgWidth,
        imgHeight
      );
      
      doc.setDrawColor(...YAAMUR_PRIMARY);
      doc.setLineWidth(2);
      doc.rect(imgX - 2, imgY - 2, imgWidth + 4, imgHeight + 4);
    } catch (error) {
      console.error("Error adding main photo:", error);
      doc.setFontSize(12);
      doc.setTextColor(150, 150, 150);
      doc.text("صورة المسجد غير متوفرة", PAGE_WIDTH / 2, 150, { align: "center" });
    }
  }
  
  doc.setFontSize(12);
  doc.setTextColor(80, 80, 80);
  const reportDate = new Date(report.report_date).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  doc.text(`تاريخ إعداد التقرير: ${reportDate}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 30, {
    align: "right"
  });
  
  addFooter(doc);
};

const addMosqueInfoPage = (doc: jsPDF, report: Report) => {
  doc.addPage();
  addHeader(doc);
  
  doc.setFontSize(22);
  doc.setTextColor(...YAAMUR_PRIMARY);
  doc.text("تفاصيل الطلب", PAGE_WIDTH - MARGIN, 40, { align: "right" });
  
  doc.setDrawColor(...YAAMUR_PRIMARY);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, 45, PAGE_WIDTH - MARGIN, 45);
  
  doc.setFillColor(...YAAMUR_SECONDARY);
  doc.rect(MARGIN, 55, PAGE_WIDTH - 2 * MARGIN, 70, "F");
  
  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);
  doc.text("Google Maps - موقع المسجد", PAGE_WIDTH / 2, 90, { align: "center" });
  
  if (report.mosques.location_link) {
    doc.setFontSize(9);
    doc.setTextColor(41, 128, 185);
    doc.textWithLink(report.mosques.location_link, PAGE_WIDTH / 2, 100, {
      align: "center",
      url: report.mosques.location_link
    });
  }
  
  const infoY = 140;
  const rowHeight = 12;
  
  const infoData = [
    { label: "اسم مشرف المسجد:", value: report.mosques.supervisor_name || "غير محدد" },
    { label: "رقم جوال المشرف:", value: report.mosques.supervisor_phone || "غير محدد" },
    { label: "الحي:", value: report.mosques.district || "غير محدد" },
    { label: "المدينة:", value: report.mosques.city || "غير محدد" },
    { label: "رابط الموقع:", value: report.mosques.location_link || "غير محدد" }
  ];
  
  infoData.forEach((item, index) => {
    const y = infoY + index * rowHeight;
    
    doc.setFillColor(...YAAMUR_SECONDARY);
    doc.rect(MARGIN, y - 8, PAGE_WIDTH - 2 * MARGIN, rowHeight, "F");
    
    doc.setFontSize(11);
    doc.setTextColor(...YAAMUR_PRIMARY);
    doc.setFont("Tajawal", "bold");
    doc.text(item.label, PAGE_WIDTH - MARGIN - 5, y, { align: "right" });
    
    doc.setTextColor(60, 60, 60);
    doc.setFont("Tajawal", "normal");
    doc.text(item.value, PAGE_WIDTH - 80, y, { align: "right" });
  });
  
  addFooter(doc);
};

const addIssuePages = (doc: jsPDF, report: Report) => {
  const issues = report.report_issues || [];
  
  issues.forEach((issue, issueIndex) => {
    doc.addPage();
    addHeader(doc);
    
    doc.setFontSize(22);
    doc.setTextColor(...YAAMUR_PRIMARY);
    doc.text("تقرير الزيارة الميدانية", PAGE_WIDTH - MARGIN, 40, { align: "right" });
    
    doc.setDrawColor(...YAAMUR_PRIMARY);
    doc.setLineWidth(0.5);
    doc.line(MARGIN, 45, PAGE_WIDTH - MARGIN, 45);
    
    doc.setFontSize(14);
    doc.setTextColor(60, 60, 60);
    doc.setFont("Tajawal", "bold");
    doc.text(`البند الرئيسي: ${issue.main_items?.name_ar || "غير محدد"}`, PAGE_WIDTH - MARGIN, 55, {
      align: "right"
    });
    doc.setFont("Tajawal", "normal");
    
    if (issue.notes) {
      doc.setFontSize(11);
      doc.setTextColor(100, 100, 100);
      doc.text(`ملاحظات: ${issue.notes}`, PAGE_WIDTH - MARGIN, 63, { align: "right" });
    }
    
    const photos = issue.issue_photos || [];
    const photoCount = Math.min(photos.length, 3);
    
    if (photoCount > 0) {
      const photoWidth = 55;
      const photoHeight = 55;
      const spacing = 5;
      const totalWidth = photoCount * photoWidth + (photoCount - 1) * spacing;
      let startX = (PAGE_WIDTH - totalWidth) / 2;
      const photoY = 75;
      
      photos.slice(0, 3).forEach((photo, photoIndex) => {
        try {
          doc.addImage(
            photo.photo_url,
            "JPEG",
            startX,
            photoY,
            photoWidth,
            photoHeight
          );
          
          doc.setDrawColor(...YAAMUR_PRIMARY);
          doc.setLineWidth(1);
          doc.rect(startX, photoY, photoWidth, photoHeight);
          
          doc.setFontSize(9);
          doc.setTextColor(100, 100, 100);
          doc.text(`صورة ${photoIndex + 1}`, startX + photoWidth / 2, photoY + photoHeight + 5, {
            align: "center"
          });
          
          startX += photoWidth + spacing;
        } catch (error) {
          console.error(`Error adding photo ${photoIndex + 1}:`, error);
          doc.setFillColor(240, 240, 240);
          doc.rect(startX, photoY, photoWidth, photoHeight, "F");
          doc.setDrawColor(...YAAMUR_PRIMARY);
          doc.rect(startX, photoY, photoWidth, photoHeight);
          doc.setFontSize(10);
          doc.setTextColor(150, 150, 150);
          doc.text("صورة غير متوفرة", startX + photoWidth / 2, photoY + photoHeight / 2, {
            align: "center"
          });
          startX += photoWidth + spacing;
        }
      });
    }
    
    const tableData = (issue.issue_items || []).map((item, idx) => {
      const quantity = item.quantity || 0;
      const unitPrice = item.sub_items?.unit_price || 0;
      const total = quantity * unitPrice;
      
      return [
        (idx + 1).toString(),
        item.sub_items?.name_ar || "غير محدد",
        quantity.toString(),
        item.sub_items?.unit_ar || "وحدة",
        `${unitPrice.toFixed(2)} ريال`,
        `${total.toFixed(2)} ريال`
      ];
    });
    
    autoTable(doc, {
      startY: photoCount > 0 ? 145 : 75,
      head: [["#", "البند الفرعي", "الكمية", "الوحدة", "سعر الوحدة", "الإجمالي"]],
      body: tableData,
      theme: "grid",
      styles: {
        font: "Tajawal",
        fontSize: 10,
        halign: "center",
        cellPadding: 4
      },
      headStyles: {
        fillColor: YAAMUR_PRIMARY,
        textColor: [255, 255, 255],
        fontStyle: "bold",
        halign: "center"
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      margin: { left: MARGIN, right: MARGIN }
    });
    
    addFooter(doc);
  });
};

const addCostSummaryPage = (doc: jsPDF, report: Report) => {
  doc.addPage();
  addHeader(doc);
  
  doc.setFontSize(22);
  doc.setTextColor(...YAAMUR_PRIMARY);
  doc.text("بنود الصيانة والتكاليف", PAGE_WIDTH - MARGIN, 40, { align: "right" });
  
  doc.setDrawColor(...YAAMUR_PRIMARY);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, 45, PAGE_WIDTH - MARGIN, 45);
  
  const operationalExpense = 10;
  let grandTotal = operationalExpense;
  
  const issues = report.report_issues || [];
  const allItems: any[] = [];
  let itemNumber = 1;
  
  issues.forEach((issue) => {
    (issue.issue_items || []).forEach((item) => {
      const quantity = item.quantity || 0;
      const unitPrice = item.sub_items?.unit_price || 0;
      const itemTotal = quantity * unitPrice;
      grandTotal += itemTotal;
      
      allItems.push([
        itemNumber.toString(),
        item.sub_items?.name_ar || "غير محدد",
        quantity.toString(),
        `${unitPrice.toFixed(2)} ريال`,
        `${itemTotal.toFixed(2)} ريال`
      ]);
      itemNumber++;
    });
  });
  
  allItems.push([
    itemNumber.toString(),
    "المصاريف التشغيلية",
    "1",
    `${operationalExpense.toFixed(2)} ريال`,
    `${operationalExpense.toFixed(2)} ريال`
  ]);
  
  autoTable(doc, {
    startY: 55,
    head: [["#", "اسم البند", "الكمية", "تكلفة الوحدة", "التكلفة الإجمالية"]],
    body: allItems,
    foot: [[
      { content: "الإجمالي الكلي", colSpan: 4, styles: { halign: "center", fontStyle: "bold" } },
      `${grandTotal.toFixed(2)} ريال`
    ]],
    theme: "grid",
    styles: {
      font: "Tajawal",
      fontSize: 10,
      halign: "center",
      cellPadding: 5
    },
    headStyles: {
      fillColor: YAAMUR_PRIMARY,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      fontSize: 11
    },
    footStyles: {
      fillColor: [230, 234, 224],
      textColor: YAAMUR_PRIMARY,
      fontStyle: "bold",
      halign: "center",
      fontSize: 12
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250]
    },
    margin: { left: MARGIN, right: MARGIN }
  });
  
  const finalY = (doc as any).lastAutoTable.finalY || 200;
  
  doc.setFillColor(255, 243, 205);
  doc.rect(MARGIN, finalY + 10, PAGE_WIDTH - 2 * MARGIN, 20, "F");
  
  doc.setFontSize(10);
  doc.setTextColor(150, 100, 0);
  doc.setFont("Tajawal", "bold");
  const note = "ملاحظة: الأسعار قابلة للتغيير في حال تأخر الاعتماد لأكثر من 30 يوماً";
  doc.text(note, PAGE_WIDTH / 2, finalY + 20, { align: "center" });
  doc.setFont("Tajawal", "normal");
  
  addFooter(doc);
};

export const generatePdf = (report: Report, fontData: ArrayBuffer): jsPDF => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });
  
  try {
    const fontBase64 = btoa(
      new Uint8Array(fontData).reduce((data, byte) => data + String.fromCharCode(byte), "")
    );
    doc.addFileToVFS("Tajawal-Regular.ttf", fontBase64);
    doc.addFont("Tajawal-Regular.ttf", "Tajawal", "normal");
    doc.addFont("Tajawal-Regular.ttf", "Tajawal", "bold");
    doc.setFont("Tajawal");
  } catch (error) {
    console.error("Error loading font:", error);
    doc.setFont("helvetica");
  }
  
  (doc as any).setR2L(true);
  
  addCoverPage(doc, report);
  addMosqueInfoPage(doc, report);
  addIssuePages(doc, report);
  addCostSummaryPage(doc, report);
  
  return doc;
};
