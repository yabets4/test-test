
/**
 * 2D Nesting Engine (Shelf First-Fit Decreasing Heuristic)
 * 
 * Logic:
 * 1. Sorts parts by height (descending) to optimize shelf packing.
 * 2. Places items into "shelves" running horizontally across the sheet.
 * 3. Starts new shelves when the current one is full.
 * 4. Starts new sheets when the current sheet is full.
 * 5. Calculates waste and identifies usable offcuts.
 */
export default class NestingEngine {
    constructor() {
        this.minOffcutDimension = 100; // Minimum dimension (mm) to consider an offcut usable
    }

    /**
     * Standardizes dimensions to millimeters.
     * @param {number|string} value 
     * @param {string} unit 
     * @returns {number}
     */
    normalize(value, unit) {
        const val = parseFloat(value) || 0;
        const u = (unit || 'mm').toLowerCase();

        switch (u) {
            case 'cm': return val * 10;
            case 'm': return val * 1000;
            case 'inch':
            case 'in': return val * 25.4;
            case 'mm':
            default: return val;
        }
    }

    /**
     * Packs parts onto sheets of a specific material size.
     * @param {Array} parts - Array of { partId, width, height, quantityToNest, unit }
     * @param {Object} material - { width, height, unit }
     * @returns {Object} { layouts: [], summary: {} }
     */
    pack(parts, material) {
        const materialUnit = material.unit || 'mm';
        const materialW = this.normalize(material.width, materialUnit);
        const materialH = this.normalize(material.height, materialUnit);

        console.log(`[NestingEngine] packing onto ${materialW}x${materialH}mm sheet (original: ${material.width}x${material.height}${materialUnit})`);

        // Expanded parts list (flatten quantity)
        let partsList = [];
        parts.forEach(p => {
            const qty = Number(p.quantityToNest || p.quantity || 0);
            const partUnit = p.unit || materialUnit; // Default to material unit if for some reason missing

            for (let i = 0; i < qty; i++) {
                partsList.push({
                    id: p.partId || p.id,
                    width: this.normalize(p.width, partUnit),
                    height: this.normalize(p.height, partUnit),
                    originalPart: p
                });
            }
        });

        console.log(`[NestingEngine] Total parts to place after flattening: ${partsList.length}`);

        // Sort by Height Descending
        partsList.sort((a, b) => b.height - a.height);

        let sheets = [];
        let currentSheet = this.createSheet(materialW, materialH, 1);
        sheets.push(currentSheet);

        partsList.forEach(part => {
            let placed = this.attemptPlacement(part, sheets, currentSheet, materialW, materialH);

            if (!placed) {
                // Try rotating it (swap width and height)
                let rotatedPart = { ...part, width: part.height, height: part.width, isRotated: true };
                placed = this.attemptPlacement(rotatedPart, sheets, currentSheet, materialW, materialH);
                if (placed) {
                    Object.assign(part, rotatedPart); // reflect in original reference if needed
                }
            }

            // Create new sheet if absolutely no fit
            if (!placed) {
                const fitsNormal = part.width <= materialW && part.height <= materialH;
                const fitsRotated = part.height <= materialW && part.width <= materialH;

                if (!fitsNormal && !fitsRotated) {
                    console.error(`[NestingEngine] Part ${part.id} physically too large for material.`);
                    return; // Skip this part
                }

                let finalPart = part;
                if (!fitsNormal && fitsRotated) {
                    finalPart = { ...part, width: part.height, height: part.width, isRotated: true };
                }

                let newSheet = this.createSheet(materialW, materialH, sheets.length + 1);
                this.startNewShelf(finalPart, newSheet);
                sheets.push(newSheet);
                currentSheet = newSheet;
            }
        });

        // Post-processing: Calculate Yield and Offcuts
        const layouts = sheets.map(sheet => {
            // CRITICAL: Flatten sheet parts from shelves before calculation
            sheet.parts = sheet.shelves.flatMap(s => s.parts);

            const usedArea = sheet.parts.reduce((sum, p) => sum + (Number(p.width) * Number(p.height)), 0);
            const totalArea = Number(materialW) * Number(materialH);
            const yieldPercentage = totalArea > 0 ? ((usedArea / totalArea) * 100).toFixed(2) : "0.00";
            const wastePercentage = (100 - Number(yieldPercentage)).toFixed(2);

            return {
                sheet_index: Number(sheet.index),
                yield_percentage: yieldPercentage,
                waste_percentage: wastePercentage,
                visual_parts: sheet.parts, // Contains { x, y, width, height, partId }
                offcuts: this.calculateOffcuts(sheet, materialW, materialH)
            };
        });

        return layouts;
    }

    createSheet(w, h, index) {
        return {
            index,
            width: w,
            height: h,
            currentY: 0, // Y position for the next new shelf
            shelves: [], // { y, height, currentX, parts: [] }
            parts: []    // Flat list of placed parts for visualizer
        };
    }

    attemptPlacement(part, sheets, currentSheet, materialW, materialH) {
        // 1. Try to fit in existing shelves of current sheet first
        for (let shelf of currentSheet.shelves) {
            if (this.canFitInShelf(part, shelf, materialW)) {
                this.placeInShelf(part, shelf);
                return true;
            }
        }

        // 2. Try to start a new shelf in current sheet
        if (this.canStartNewShelf(part, currentSheet, materialH)) {
            this.startNewShelf(part, currentSheet);
            return true;
        }

        // 3. Try to backfill earlier sheets
        for (let i = 0; i < sheets.length; i++) {
            if (sheets[i] === currentSheet) continue; // already checked

            for (let shelf of sheets[i].shelves) {
                if (this.canFitInShelf(part, shelf, materialW)) {
                    this.placeInShelf(part, shelf);
                    return true;
                }
            }

            if (this.canStartNewShelf(part, sheets[i], materialH)) {
                this.startNewShelf(part, sheets[i]);
                return true;
            }
        }

        return false;
    }

    canFitInShelf(part, shelf, sheetWidth) {
        // Fits if width is available and part height <= shelf height
        // NOTE: If part is vastly shorter than shelf, it wastes vertical space in that slot, 
        // but strictly speaking it fits.
        if (part.height > shelf.height) return false;
        if (shelf.currentX + part.width <= sheetWidth) return true;
        return false;
    }

    placeInShelf(part, shelf) {
        const placedPart = {
            partId: part.id,
            x: shelf.currentX,
            y: shelf.y,
            width: part.width,
            height: part.height,
            originalHeight: part.originalPart?.height || part.height,
            isRotated: part.isRotated || false
        };

        shelf.parts.push(placedPart);
        shelf.currentX += part.width;

        // Add to sheet's master list
        // Note: We need to reference the sheet properly. 
        // In this simple object model, 'shelf' is held by 'sheet'. 
        // We'll update master list at the end or pass context.
        // Quick fix: The 'shelf' object is reference based, but getting back to 'sheet' is hard without link.
        // Better: We won't maintain a master 'parts' list on sheet during loop, we'll derive it.
    }

    canStartNewShelf(part, sheet, sheetHeight) {
        if (sheet.currentY + part.height <= sheetHeight) return true;
        return false;
    }

    startNewShelf(part, sheet) {
        const shelf = {
            y: sheet.currentY,
            height: part.height, // Shelf height is determined by the first (tallest) item
            currentX: 0,
            parts: []
        };

        this.placeInShelf(part, shelf);
        sheet.shelves.push(shelf);
        sheet.currentY += part.height;
    }

    calculateOffcuts(sheet, materialW, materialH) {
        let offcuts = [];
        // Note: sheet.parts is already flattened in the map loop above

        // Simple Offcut Strategy: 
        // 1. Right Remnant for each shelf? (Too fragmented)
        // 2. Bottom Remnant (The unused vertical space at the bottom)

        // A. Bottom Large Offcut
        const usedHeight = Number(sheet.currentY);
        const remainingHeight = Number(materialH) - usedHeight;

        if (remainingHeight >= this.minOffcutDimension) {
            offcuts.push({
                partId: `OFFCUT-${sheet.index}-BOTTOM`,
                width: Number(materialW),
                height: remainingHeight,
                area: Number(materialW) * remainingHeight,
                x: 0,
                y: usedHeight,
                type: 'offcut'
            });
        }

        // B. Shelf-end Offcuts (optional, can be messy)
        return offcuts;
    }
}
