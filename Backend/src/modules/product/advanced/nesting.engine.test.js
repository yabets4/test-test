import { expect } from 'chai';
import NestingEngine from './nesting.engine.js';

describe('NestingEngine', () => {
    let engine;

    beforeEach(() => {
        engine = new NestingEngine();
    });

    it('should pack parts efficiently without rotation if they fit normally', () => {
        const parts = [
            { id: 'P1', width: 100, height: 100, quantityToNest: 4 }
        ];
        const material = { width: 200, height: 200 };

        const layouts = engine.pack(parts, material);
        expect(layouts.length).to.equal(1);
        expect(layouts[0].visual_parts.length).to.equal(4);
    });

    it('should utilize rotation to fit parts that would otherwise require multiple sheets', () => {
        const parts = [
            { id: 'R1', width: 100, height: 200, quantityToNest: 1 }
        ];
        const material = { width: 200, height: 100 };

        const layouts = engine.pack(parts, material);
        expect(layouts.length).to.equal(1);
        const placed = layouts[0].visual_parts[0];

        expect(placed.isRotated).to.be.true;
        expect(placed.width).to.equal(200);
        expect(placed.height).to.equal(100);
    });

    it('should calculate offcuts for remaining space', () => {
        const parts = [
            { id: 'P1', width: 100, height: 100, quantityToNest: 1 }
        ];
        const material = { width: 100, height: 300 };

        const layouts = engine.pack(parts, material);
        expect(layouts[0].offcuts.length).to.be.greaterThan(0);
        expect(layouts[0].offcuts[0].height).to.equal(200);
    });
});
