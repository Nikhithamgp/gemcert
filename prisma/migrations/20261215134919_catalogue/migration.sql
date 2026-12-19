-- CreateEnum
CREATE TYPE "CategoryLayout" AS ENUM ('GRID', 'NAVARATNA');

-- CreateTable
CREATE TABLE "CatalogueCategory" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "blurb" TEXT NOT NULL,
    "intro" TEXT,
    "coverObjectKey" TEXT,
    "pageObjectKey" TEXT,
    "icon" JSONB,
    "layout" "CategoryLayout" NOT NULL DEFAULT 'GRID',
    "position" INTEGER NOT NULL DEFAULT 0,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogueCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CatalogueGroup" (
    "id" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "blurb" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogueGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CatalogueItem" (
    "id" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "groupId" UUID,
    "name" TEXT NOT NULL,
    "size" TEXT,
    "shape" TEXT,
    "form" TEXT,
    "price" TEXT,
    "description" TEXT,
    "details" JSONB NOT NULL DEFAULT '[]',
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogueItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CataloguePhoto" (
    "id" UUID NOT NULL,
    "itemId" UUID NOT NULL,
    "objectKey" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CataloguePhoto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CatalogueCategory_slug_key" ON "CatalogueCategory"("slug");

-- CreateIndex
CREATE INDEX "CatalogueCategory_position_idx" ON "CatalogueCategory"("position");

-- CreateIndex
CREATE INDEX "CatalogueGroup_categoryId_position_idx" ON "CatalogueGroup"("categoryId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "CatalogueGroup_categoryId_name_key" ON "CatalogueGroup"("categoryId", "name");

-- CreateIndex
CREATE INDEX "CatalogueItem_categoryId_position_idx" ON "CatalogueItem"("categoryId", "position");

-- CreateIndex
CREATE INDEX "CatalogueItem_groupId_idx" ON "CatalogueItem"("groupId");

-- CreateIndex
CREATE UNIQUE INDEX "CataloguePhoto_objectKey_key" ON "CataloguePhoto"("objectKey");

-- CreateIndex
CREATE INDEX "CataloguePhoto_itemId_position_idx" ON "CataloguePhoto"("itemId", "position");

-- AddForeignKey
ALTER TABLE "CatalogueGroup" ADD CONSTRAINT "CatalogueGroup_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "CatalogueCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CatalogueItem" ADD CONSTRAINT "CatalogueItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "CatalogueCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CatalogueItem" ADD CONSTRAINT "CatalogueItem_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "CatalogueGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CataloguePhoto" ADD CONSTRAINT "CataloguePhoto_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "CatalogueItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
