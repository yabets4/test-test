
import pool from '../../../loaders/db.loader.js';

export const FinishedProductModel = {
	async findAll(companyId) {
		const q = `
			SELECT * FROM finished_products
			WHERE company_id = $1
			ORDER BY created_at DESC
		`;
		const { rows } = await pool.query(q, [companyId]);
		return rows;
	},

	async getFormInfo(companyId) {
		const productsQ = `SELECT product_id as value, product_name as label, product_name, sku, category, description, price, cost_price FROM products WHERE company_id = $1 AND status = 'Active'`;
		const categoriesQ = `SELECT name as value, name as label FROM categories WHERE company_id = $1`;
		const locationsQ = `SELECT name as value, name as label FROM locations WHERE company_id = $1`;

		const [products, categories, locations] = await Promise.all([
			pool.query(productsQ, [companyId]),
			pool.query(categoriesQ, [companyId]),
			pool.query(locationsQ, [companyId])
		]);

		return {
			products: products.rows,
			categories: categories.rows,
			locations: locations.rows
		};
	},

	async findById(companyId, finishedProductId) {
		const q = `
			SELECT * FROM finished_products
			WHERE company_id = $1 AND finished_product_id = $2
			LIMIT 1
		`;
		const { rows } = await pool.query(q, [companyId, finishedProductId]);
		return rows[0] || null;
	},

	async insert(companyId, data) {
		const client = await pool.connect();
		try {
			await client.query('BEGIN');

			// 1. Validate materials_used if provided
			let materials = data.materials_used || null;
			if (typeof materials === 'string') {
				try {
					materials = JSON.parse(materials);
				} catch (e) {
					materials = null;
				}
			}

			if (Array.isArray(materials) && materials.length > 0) {
				for (const m of materials) {
					if (!m.raw_material_id) continue;
					const exists = await client.query(
						'SELECT 1 FROM raw_materials WHERE company_id = $1 AND raw_material_id = $2',
						[companyId, m.raw_material_id]
					);
					if (exists.rowCount === 0) {
						throw new Error(`Material ${m.raw_material_id} does not exist in inventory.`);
					}
				}
			}

			// generate finished_product_id using companies.next_product_number if available
			const nextRes = await client.query(
				`UPDATE companies SET next_product_number = COALESCE(next_product_number, 0) + 1 WHERE company_id = $1 RETURNING next_product_number`,
				[companyId]
			);
			let nextNum = Date.now();
			if (nextRes.rows[0] && nextRes.rows[0].next_product_number) {
				nextNum = parseInt(nextRes.rows[0].next_product_number, 10) || nextNum;
			}
			const finished_product_id = `FGD-${String(nextNum).padStart(3, '0')}`;

			const insertQ = `
				INSERT INTO finished_products (
					company_id, finished_product_id, product_id, product_name, sku, quantity, 
					location, lot_number, serial_number, cost_price, selling_price, 
					materials_used, status, uom, tags, image_url, description, category, 
					min_stock_level, assembly_time, created_at, updated_at
				) VALUES (
					$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,NOW(),NOW()
				) RETURNING *
			`;

			const values = [
				companyId,
				finished_product_id,
				data.product_id || null,
				data.product_name || data.name || null,
				data.sku || null,
				data.quantity || 0,
				data.location || null,
				data.lot_number || null,
				data.serial_number || null,
				data.cost_price || null,
				data.selling_price || null,
				materials,
				data.status || 'Available',
				data.uom || null,
				data.tags || null,
				data.image_url || data.imageUrl || null,
				data.description || null,
				data.category || null,
				data.min_stock_level || 0,
				data.assembly_time || null
			];

			const { rows } = await client.query(insertQ, values);
			await client.query('COMMIT');
			return rows[0];
		} catch (err) {
			await client.query('ROLLBACK');
			throw err;
		} finally {
			client.release();
		}
	},

	async update(companyId, finishedProductId, data) {
		const client = await pool.connect();
		try {
			await client.query('BEGIN');

			// 1. Validate materials_used if provided
			let materials = data.materials_used || null;
			if (typeof materials === 'string') {
				try {
					materials = JSON.parse(materials);
				} catch (e) {
					materials = null;
				}
			}

			if (Array.isArray(materials) && materials.length > 0) {
				for (const m of materials) {
					if (!m.raw_material_id) continue;
					const exists = await client.query(
						'SELECT 1 FROM raw_materials WHERE company_id = $1 AND raw_material_id = $2',
						[companyId, m.raw_material_id]
					);
					if (exists.rowCount === 0) {
						throw new Error(`Material ${m.raw_material_id} does not exist in inventory.`);
					}
				}
			}

			const q = `
				UPDATE finished_products SET
					product_id = $1,
					product_name = $2,
					sku = $3,
					quantity = $4,
					location = $5,
					lot_number = $6,
					serial_number = $7,
					cost_price = $8,
					selling_price = $9,
					materials_used = $10,
					status = $11,
					uom = $12,
					tags = $13,
					image_url = $14,
					description = $15,
					category = $16,
					min_stock_level = $17,
					assembly_time = $18,
					updated_at = NOW()
				WHERE company_id = $19 AND finished_product_id = $20
				RETURNING *
			`;

			const values = [
				data.product_id || null,
				data.product_name || data.name || null,
				data.sku || null,
				data.quantity || null,
				data.location || null,
				data.lot_number || null,
				data.serial_number || null,
				data.cost_price || null,
				data.selling_price || null,
				materials,
				data.status || null,
				data.uom || null,
				data.tags || null,
				data.image_url || data.imageUrl || null,
				data.description || null,
				data.category || null,
				data.min_stock_level || 0,
				data.assembly_time || null,
				companyId,
				finishedProductId
			];

			const { rows } = await client.query(q, values);
			await client.query('COMMIT');
			return rows[0];
		} catch (err) {
			await client.query('ROLLBACK');
			throw err;
		} finally {
			client.release();
		}
	},

	async updateStatus(companyId, finishedProductId, status) {
		const q = `
			UPDATE finished_products SET
				status = $1,
				updated_at = NOW()
			WHERE company_id = $2 AND finished_product_id = $3
			RETURNING *
		`;
		const { rows } = await pool.query(q, [status, companyId, finishedProductId]);
		return rows[0];
	},

	async delete(companyId, finishedProductId) {
		const res = await pool.query(
			`DELETE FROM finished_products WHERE company_id = $1 AND finished_product_id = $2`,
			[companyId, finishedProductId]
		);
		return res.rowCount > 0;
	},

	async deductStock(companyId, identifier, quantity) {
		const client = await pool.connect();
		try {
			await client.query('BEGIN');

			// Lock ALL candidate rows at once for safety
			const findQ = `
				SELECT finished_product_id, quantity 
				FROM finished_products 
				WHERE company_id = $1 
				AND (product_id = $2 OR sku = $2 OR product_name = $2 OR finished_product_id = $2) 
				AND quantity > 0
				ORDER BY created_at ASC
				FOR UPDATE
			`;
			const { rows } = await client.query(findQ, [companyId, identifier]);

			let remainingToDeduct = quantity;
			for (const row of rows) {
				if (remainingToDeduct <= 0) break;

				const deductAmount = Math.min(row.quantity, remainingToDeduct);
				await client.query(
					`UPDATE finished_products SET quantity = quantity - $1 WHERE company_id = $2 AND finished_product_id = $3`,
					[deductAmount, companyId, row.finished_product_id]
				);
				remainingToDeduct -= deductAmount;
			}

			if (remainingToDeduct > 0) {
				throw new Error(`Insufficient stock for identifier ${identifier}. Missing: ${remainingToDeduct}`);
			}

			await client.query('COMMIT');
		} catch (err) {
			await client.query('ROLLBACK');
			throw err;
		} finally {
			client.release();
		}
	}
};
