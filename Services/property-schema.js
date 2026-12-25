export const propertySchema = {
    title: { label: 'Listing title', type: 'string', required: true, min: 2, max: 200 },
    city: { label: 'City', type: 'string', required: true, min: 2, max: 100 },
    type: { label: 'Property type', type: 'enum', required: true, values: ['apartment', 'house', 'office'] },
    dealType: { label: 'Deal type', type: 'enum', required: true, values: ['sale', 'rent'] },
    areaM2: { label: 'Area (m²)', type: 'number', required: true, min: 10.01 },
    rooms: { label: 'Rooms', type: 'integer', required: true, min: 0, max: 20 },
    price: { label: 'Price (₸, per month for rent)', type: 'number', required: true, min: 0.01 }
};
