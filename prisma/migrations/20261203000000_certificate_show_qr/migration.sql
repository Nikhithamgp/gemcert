-- Per-certificate switch for printing the verification QR code. Existing certificates keep theirs.
ALTER TABLE "Certificate" ADD COLUMN "showQr" BOOLEAN NOT NULL DEFAULT true;
