package com.placeai.service;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.properties.TextAlignment;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class PdfService {

    public byte[] generateOfferLetter(
            String studentName,
            String companyName,
            String department,
            String packageAmount) {

        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {

            PdfWriter writer = new PdfWriter(out);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            String today = LocalDate.now()
                    .format(DateTimeFormatter.ofPattern("dd MMMM yyyy"));

            document.add(
                    new Paragraph("PlaceAI")
                            .setBold()
                            .setFontSize(20)
                            .setFontColor(ColorConstants.DARK_GRAY));

            document.add(
                    new Paragraph("Campus Placement Intelligence Platform")
                            .setFontSize(10)
                            .setFontColor(ColorConstants.GRAY)
                            .setMarginBottom(25));

            document.add(new Paragraph("Date : " + today));

            document.add(
                    new Paragraph("OFFER OF EMPLOYMENT")
                            .setBold()
                            .setFontSize(16)
                            .setTextAlignment(TextAlignment.CENTER)
                            .setMarginTop(15));

            document.add(new Paragraph("\nDear " + studentName + ","));

            document.add(new Paragraph(
                    "Congratulations! We are pleased to offer you a position at "
                            + companyName
                            + " in the "
                            + department
                            + " department. This offer is based on your successful performance during the campus recruitment process conducted through PlaceAI."
            ).setMarginTop(15));

            document.add(
                    new Paragraph("\nOffer Details")
                            .setBold()
                            .setFontSize(13));

            document.add(new Paragraph("Company : " + companyName));
            document.add(new Paragraph("Department : " + department));
            document.add(new Paragraph("Annual Package (CTC) : " + packageAmount));

            document.add(new Paragraph(
                    "\nPlease log in to your PlaceAI portal to accept or decline this offer. "
                            + "The official appointment letter will be shared by the company after acceptance."
            ).setMarginTop(20));

            document.add(new Paragraph(
                    "\nWe wish you a successful and rewarding career ahead."
            ));

            document.add(new Paragraph(
                    "\nRegards,\nPlaceAI Placement Cell"
            ).setMarginTop(25));

            document.add(
                    new Paragraph(
                            "\n\nThis is a system-generated document."
                    )
                            .setTextAlignment(TextAlignment.CENTER)
                            .setFontColor(ColorConstants.GRAY)
                            .setFontSize(9));

            document.close();

        } catch (Exception e) {
            throw new RuntimeException("Unable to generate PDF", e);
        }

        return out.toByteArray();
    }
}