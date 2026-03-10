import { expect } from 'chai';
import BOMRulesEngine from './bom.rules.engine.js';

describe('BOMRulesEngine', () => {

    describe('evaluateConditions', () => {
        it('should return true if no conditions provided', () => {
            expect(BOMRulesEngine.evaluateConditions(null, {})).to.be.true;
            expect(BOMRulesEngine.evaluateConditions([], {})).to.be.true;
        });

        it('should evaluate equality correctly', () => {
            const conditions = [{ field: 'color', operator: '==', value: 'red' }];
            expect(BOMRulesEngine.evaluateConditions(conditions, { color: 'red' })).to.be.true;
            expect(BOMRulesEngine.evaluateConditions(conditions, { color: 'blue' })).to.be.false;
        });

        it('should evaluate numeric operators correctly', () => {
            const conditions = [{ field: 'width', operator: '>=', value: 100 }];
            expect(BOMRulesEngine.evaluateConditions(conditions, { width: 120 })).to.be.true;
            expect(BOMRulesEngine.evaluateConditions(conditions, { width: 100 })).to.be.true;
            expect(BOMRulesEngine.evaluateConditions(conditions, { width: 80 })).to.be.false;
        });
    });

    describe('executeActions', () => {
        const baseComponents = [
            { component_id: 'C1', name: 'Base Board', quantity: 1 }
        ];

        it('should add a component', () => {
            const actions = [{ type: 'add_component', new_component: { component_id: 'C2', name: 'Screw' }, quantity_modifier: 2 }];
            const result = BOMRulesEngine.executeActions(baseComponents, actions);
            expect(result.length).to.equal(2);
            expect(result[1].component_id).to.equal('C2');
            expect(result[1].quantity).to.equal(1); // default from object
        });

        it('should remove a component', () => {
            const actions = [{ type: 'remove_component', target_component_id: 'C1' }];
            const result = BOMRulesEngine.executeActions(baseComponents, actions);
            expect(result.length).to.equal(0);
        });

        it('should modify quantity of a component', () => {
            const actions = [{ type: 'modify_quantity', target_component_id: 'C1', quantity_modifier: 3 }];
            const result = BOMRulesEngine.executeActions(baseComponents, actions);
            expect(result[0].quantity).to.equal(4);
        });
    });

    describe('apply (Full Engine Flow)', () => {
        it('should run correctly through multiple rules enforcing priority', () => {
            const baseComponents = [{ id: 'C1', component_id: 'C1', quantity: 1 }];
            const rules = [
                {
                    priority: 2,
                    conditions: [{ field: 'addPaint', operator: '==', value: 'yes' }],
                    actions: [{ type: 'add_component', new_component: { id: 'P1', quantity: 1 } }]
                },
                {
                    priority: 1, // should run first
                    conditions: [],
                    actions: [{ type: 'modify_quantity', target_component_id: 'C1', quantity_modifier: 1 }]
                }
            ];

            const result = BOMRulesEngine.apply(rules, baseComponents, { addPaint: 'yes' });

            expect(result.length).to.equal(2);
            expect(result.find(c => c.id === 'C1').quantity).to.equal(2);
            expect(result.find(c => c.id === 'P1')).to.exist;
        });
    });
});
