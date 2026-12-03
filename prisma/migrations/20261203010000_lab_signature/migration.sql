-- Signatory signature image and qualifications printed on cards and reports.
ALTER TABLE "LabSettings" ADD COLUMN "signatoryQualifications" TEXT;
ALTER TABLE "LabSettings" ADD COLUMN "signatureObjectKey" TEXT;
