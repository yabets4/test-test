const mockFinishedGoods = [
  {
    id: 'FG001',
    productCode: 'TBL-OAK-001',
    name: 'Classic Oak Dining Table',
    description: 'Sturdy dining table crafted from high-quality kiln-dried oak. Seats 6-8 people. Dimensions: 72"L x 36"W x 30"H.',
    category: 'Dining Furniture',
    sellingPrice: 1200.00,
    productionCost: 750.00,
    currentStock: 15, // Will be updated
    minStockLevel: 5,
    location: 'Finished Goods Warehouse A, Zone 1',
    imageUrl: '/images/oak-table.jpg',
    assemblyTime: '8 hours',
    materialsUsed: ['RM001', 'RM003']
  },
  {
    id: 'FG002',
    productCode: 'SOF-VEL-BLU-001',
    name: 'Luxury Blue Velvet Sofa',
    description: 'Elegant three-seater sofa upholstered in plush blue velvet. Solid wood frame with high-density foam cushions. Dimensions: 84"L x 38"W x 32"H.',
    category: 'Living Room Furniture',
    sellingPrice: 1850.00,
    productionCost: 1100.00,
    currentStock: 8,
    minStockLevel: 3,
    location: 'Finished Goods Warehouse B, Aisle 3',
    imageUrl: '/images/blue-sofa.jpg',
    assemblyTime: '12 hours',
    materialsUsed: ['RM002', 'RM003']
  },
  {
    id: 'FG003',
    productCode: 'CHR-STL-MOD-001',
    name: 'Modern Steel & Leather Chair',
    description: 'Sleek, minimalist chair with a brushed steel frame and brown leather upholstery. Ergonomic design for comfort. Dimensions: 24"W x 24"D x 34"H.',
    category: 'Seating',
    sellingPrice: 450.00,
    productionCost: 280.00,
    currentStock: 25,
    minStockLevel: 10,
    location: 'Finished Goods Warehouse A, Zone 2',
    imageUrl: '/images/steel-chair.jpg',
    assemblyTime: '4 hours',
    materialsUsed: ['RM004', 'RM005']
  },
  {
    id: 'FG004',
    productCode: 'BED-KNG-LUX-001',
    name: 'Luxury King Size Bed Frame',
    description: 'Grand bed frame with a padded headboard, suitable for a king-size mattress. Dark wood finish.',
    category: 'Bedroom Furniture',
    sellingPrice: 950.00,
    productionCost: 600.00,
    currentStock: 3,
    minStockLevel: 1,
    location: 'Finished Goods Warehouse B, Aisle 1',
    imageUrl: '/images/king-bed.jpg',
    assemblyTime: '10 hours',
    materialsUsed: ['RM001', 'RM003']
  },
];

const mockFinishedGoodMovements = [
  // Example: an initial outbound movement if needed, otherwise starts empty
  {
      id: 'FGM001',
      finishedGoodId: 'FG003',
      movementType: 'Outbound',
      quantity: 2,
      uom: 'units', // Assuming units for finished goods
      movementDate: '2025-07-08',
      sourceDocument: 'ORD004', // Link to order ID
      destinationDocument: 'DELIVERY-ORD004', // A mock delivery doc
      responsiblePerson: 'Emily White',
      fromLocation: 'Finished Goods Warehouse A, Zone 2',
      notes: 'Fulfilled order ORD004.'
  }
];

export { mockFinishedGoods, mockFinishedGoodMovements };