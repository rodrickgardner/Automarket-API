// server.js - AutoMarket Lite API

// ============================================
// SECTION 1: IMPORTS AND SETUP
// ============================================

// Import express - CommonJS syntax (Node.js way)
const express = require('express');

// Create an express application
const app = express();

// Define port - use environment variable or 3000 as default
const PORT = process.env.PORT || 3000;

// ============================================
// SECTION 2: MIDDLEWARE
// ============================================

// Middleware to parse JSON bodies
app.use(express.json());

// Custom middleware - logs every request
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next(); // Always call next() to continue
});

// ============================================
// SECTION 3: SAMPLE DATA
// ============================================

// In-memory database (will be replaced with MongoDB in Day 4)
let vehicles = [
    {
        id: 1,
        make: "Toyota",
        model: "Harrier",
        year: 2018,
        price: 1500000,
        location: "Nairobi",
        transmission: "Automatic",
        fuelType: "Petrol",
        mileage: 45000,
        featured: true,
        createdAt: "2024-01-15T10:30:00.000Z"
    },
    {
        id: 2,
        make: "Subaru",
        model: "Forester",
        year: 2019,
        price: 1800000,
        location: "Mombasa",
        transmission: "Automatic",
        fuelType: "Petrol",
        mileage: 35000,
        featured: false,
        createdAt: "2024-01-20T14:20:00.000Z"
    },
    {
        id: 3,
        make: "Toyota",
        model: "Land Cruiser",
        year: 2020,
        price: 5000000,
        location: "Nairobi",
        transmission: "Automatic",
        fuelType: "Diesel",
        mileage: 25000,
        featured: true,
        createdAt: "2024-02-01T09:15:00.000Z"
    },
    {
        id: 4,
        make: "Nissan",
        model: "X-Trail",
        year: 2019,
        price: 1700000,
        location: "Kisumu",
        transmission: "CVT",
        fuelType: "Petrol",
        mileage: 42000,
        featured: false,
        createdAt: "2024-02-05T16:45:00.000Z"
    }
];

// ============================================
// SECTION 4: HELPER FUNCTIONS
// ============================================

/**
 * Generate a new ID for a vehicle
 */
function generateNewId() {
    return vehicles.length > 0 
        ? Math.max(...vehicles.map(v => v.id)) + 1 
        : 1;
}

/**
 * Validate vehicle data
 */
function isValidVehicle(vehicle) {
    const requiredFields = ['make', 'model', 'year', 'price', 'location'];
    
    for (const field of requiredFields) {
        if (!vehicle[field]) {
            return { valid: false, message: `Missing required field: ${field}` };
        }
    }
    
    if (vehicle.year < 1900 || vehicle.year > new Date().getFullYear() + 1) {
        return { valid: false, message: 'Year must be between 1900 and next year' };
    }
    
    if (vehicle.price < 1000) {
        return { valid: false, message: 'Price must be at least Ksh 1,000' };
    }
    
    return { valid: true };
}

// ============================================
// SECTION 5: ROUTES - GET REQUESTS
// ============================================

// ----- HOME ROUTE (Root) -----
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>AutoMarket API</title>
            <style>
                body { font-family: Arial; max-width: 800px; margin: 50px auto; padding: 20px; }
                h1 { color: #e74c3c; }
                .endpoint { background: #f8f9fa; padding: 10px; margin: 10px 0; border-left: 4px solid #e74c3c; }
                code { background: #eee; padding: 2px 5px; }
            </style>
        </head>
        <body>
            <h1>🚗 AutoMarket API</h1>
            <p>Welcome to the AutoMarket API server. Use these endpoints:</p>
            
            <div class="endpoint">
                <strong>GET <code>/api/vehicles</code></strong>
                <p>Get all vehicles</p>
            </div>
            
            <div class="endpoint">
                <strong>GET <code>/api/vehicles/:id</code></strong>
                <p>Get vehicle by ID (e.g., <code>/api/vehicles/1</code>)</p>
            </div>
            
            <div class="endpoint">
                <strong>GET <code>/api/search</code></strong>
                <p>Search vehicles with filters:<br>
                <code>/api/search?make=Toyota</code><br>
                <code>/api/search?location=Nairobi&maxPrice=2000000</code></p>
            </div>
            
            <div class="endpoint">
                <strong>GET <code>/api/featured</code></strong>
                <p>Get featured vehicles</p>
            </div>
            
            <div class="endpoint">
                <strong>GET <code>/api/locations</code></strong>
                <p>Get all available locations</p>
            </div>
            
            <div class="endpoint">
                <strong>GET <code>/api/stats</code></strong>
                <p>Get vehicle statistics</p>
            </div>
            
            <hr>
            
            <h2>📝 POST/PUT/DELETE Routes</h2>
            <p>Use Postman or curl to test these:</p>
            
            <div class="endpoint">
                <strong>POST <code>/api/vehicles</code></strong>
                <p>Add a new vehicle (send JSON body)</p>
            </div>
            
            <div class="endpoint">
                <strong>PUT <code>/api/vehicles/:id</code></strong>
                <p>Update a vehicle</p>
            </div>
            
            <div class="endpoint">
                <strong>DELETE <code>/api/vehicles/:id</code></strong>
                <p>Delete a vehicle</p>
            </div>
        </body>
        </html>
    `);
});

// ----- GET ALL VEHICLES -----
app.get('/api/vehicles', (req, res) => {
    res.json({
        success: true,
        count: vehicles.length,
        data: vehicles
    });
});

// ----- GET VEHICLE BY ID -----
app.get('/api/vehicles/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    // Find vehicle by ID
    const vehicle = vehicles.find(v => v.id === id);
    
    // If not found, return 404
    if (!vehicle) {
        return res.status(404).json({
            success: false,
            error: `Vehicle with ID ${id} not found`
        });
    }
    
    // Return the vehicle
    res.json({
        success: true,
        data: vehicle
    });
});

// ----- SEARCH VEHICLES -----
app.get('/api/search', (req, res) => {
    // Get query parameters
    const { 
        make, 
        model, 
        location, 
        minPrice, 
        maxPrice, 
        minYear, 
        maxYear,
        transmission,
        fuelType,
        featured 
    } = req.query;
    
    // Start with all vehicles
    let filteredVehicles = [...vehicles];
    
    // Apply filters (only if they exist)
    if (make) {
        filteredVehicles = filteredVehicles.filter(v => 
            v.make.toLowerCase().includes(make.toLowerCase())
        );
    }
    
    if (model) {
        filteredVehicles = filteredVehicles.filter(v => 
            v.model.toLowerCase().includes(model.toLowerCase())
        );
    }
    
    if (location) {
        filteredVehicles = filteredVehicles.filter(v => 
            v.location.toLowerCase().includes(location.toLowerCase())
        );
    }
    
    if (minPrice) {
        filteredVehicles = filteredVehicles.filter(v => 
            v.price >= parseInt(minPrice)
        );
    }
    
    if (maxPrice) {
        filteredVehicles = filteredVehicles.filter(v => 
            v.price <= parseInt(maxPrice)
        );
    }
    
    if (minYear) {
        filteredVehicles = filteredVehicles.filter(v => 
            v.year >= parseInt(minYear)
        );
    }
    
    if (maxYear) {
        filteredVehicles = filteredVehicles.filter(v => 
            v.year <= parseInt(maxYear)
        );
    }
    
    if (transmission) {
        filteredVehicles = filteredVehicles.filter(v => 
            v.transmission.toLowerCase() === transmission.toLowerCase()
        );
    }
    
    if (fuelType) {
        filteredVehicles = filteredVehicles.filter(v => 
            v.fuelType.toLowerCase() === fuelType.toLowerCase()
        );
    }
    
    if (featured === 'true') {
        filteredVehicles = filteredVehicles.filter(v => v.featured);
    }
    
    res.json({
        success: true,
        count: filteredVehicles.length,
        filters: req.query,
        data: filteredVehicles
    });
});

// ----- GET FEATURED VEHICLES -----
app.get('/api/featured', (req, res) => {
    const featuredVehicles = vehicles.filter(v => v.featured);
    
    res.json({
        success: true,
        count: featuredVehicles.length,
        data: featuredVehicles
    });
});

// ----- GET ALL LOCATIONS -----
app.get('/api/locations', (req, res) => {
    const locations = [...new Set(vehicles.map(v => v.location))];
    
    res.json({
        success: true,
        count: locations.length,
        data: locations
    });
});

// ----- GET VEHICLE STATISTICS -----
app.get('/api/stats', (req, res) => {
    // Calculate statistics
    const totalVehicles = vehicles.length;
    const totalValue = vehicles.reduce((sum, v) => sum + v.price, 0);
    const avgPrice = totalVehicles > 0 ? totalValue / totalVehicles : 0;
    
    // Count by make
    const byMake = vehicles.reduce((acc, v) => {
        acc[v.make] = (acc[v.make] || 0) + 1;
        return acc;
    }, {});
    
    // Count by location
    const byLocation = vehicles.reduce((acc, v) => {
        acc[v.location] = (acc[v.location] || 0) + 1;
        return acc;
    }, {});
    
    // Featured count
    const featuredCount = vehicles.filter(v => v.featured).length;
    
    // Most expensive vehicle
    const mostExpensive = [...vehicles].sort((a, b) => b.price - a.price)[0];
    
    // Newest vehicle
    const newest = [...vehicles].sort((a, b) => b.year - a.year)[0];
    
    res.json({
        success: true,
        data: {
            totalVehicles,
            totalValue,
            averagePrice: Math.round(avgPrice),
            featuredCount,
            byMake,
            byLocation,
            mostExpensive: mostExpensive ? {
                id: mostExpensive.id,
                name: `${mostExpensive.make} ${mostExpensive.model}`,
                price: mostExpensive.price
            } : null,
            newest: newest ? {
                id: newest.id,
                name: `${newest.make} ${newest.model}`,
                year: newest.year
            } : null
        }
    });
});

// ============================================
// SECTION 6: ROUTES - POST, PUT, DELETE
// ============================================

// ----- ADD NEW VEHICLE (POST) -----
app.post('/api/vehicles', (req, res) => {
    // Get vehicle data from request body
    const newVehicle = req.body;
    
    // Validate the data
    const validation = isValidVehicle(newVehicle);
    if (!validation.valid) {
        return res.status(400).json({
            success: false,
            error: validation.message
        });
    }
    
    // Create complete vehicle object
    const vehicleToAdd = {
        id: generateNewId(),
        ...newVehicle,
        featured: newVehicle.featured || false,
        createdAt: new Date().toISOString()
    };
    
    // Add to our "database"
    vehicles.push(vehicleToAdd);
    
    // Return success
    res.status(201).json({
        success: true,
        message: 'Vehicle added successfully',
        data: vehicleToAdd
    });
});

// ----- UPDATE VEHICLE (PUT) -----
app.put('/api/vehicles/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const updates = req.body;
    
    // Find vehicle index
    const index = vehicles.findIndex(v => v.id === id);
    
    if (index === -1) {
        return res.status(404).json({
            success: false,
            error: `Vehicle with ID ${id} not found`
        });
    }
    
    // Update vehicle (preserve id and createdAt)
    vehicles[index] = {
        ...vehicles[index],
        ...updates,
        id: id, // Ensure ID doesn't change
        updatedAt: new Date().toISOString()
    };
    
    res.json({
        success: true,
        message: 'Vehicle updated successfully',
        data: vehicles[index]
    });
});

// ----- PARTIALLY UPDATE VEHICLE (PATCH) -----
app.patch('/api/vehicles/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const updates = req.body;
    
    // Find vehicle index
    const index = vehicles.findIndex(v => v.id === id);
    
    if (index === -1) {
        return res.status(404).json({
            success: false,
            error: `Vehicle with ID ${id} not found`
        });
    }
    
    // Update only provided fields
    vehicles[index] = {
        ...vehicles[index],
        ...updates,
        id: id,
        updatedAt: new Date().toISOString()
    };
    
    res.json({
        success: true,
        message: 'Vehicle updated partially',
        data: vehicles[index]
    });
});

// ----- DELETE VEHICLE (DELETE) -----
app.delete('/api/vehicles/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    // Find vehicle index
    const index = vehicles.findIndex(v => v.id === id);
    
    if (index === -1) {
        return res.status(404).json({
            success: false,
            error: `Vehicle with ID ${id} not found`
        });
    }
    
    // Remove vehicle
    const deletedVehicle = vehicles.splice(index, 1)[0];
    
    res.json({
        success: true,
        message: 'Vehicle deleted successfully',
        data: deletedVehicle
    });
});

// ============================================
// SECTION 7: ERROR HANDLING
// ============================================

// Handle 404 - Route not found
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: `Cannot ${req.method} ${req.originalUrl} - Route not found`
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err.stack);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// ============================================
// SECTION 8: START THE SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`
    🚀 AutoMarket API Server is running!
    📍 http://localhost:${PORT}
    
    Available endpoints:
    ────────────────────────────────────────────
    GET    /                          - API info
    GET    /api/vehicles              - All vehicles
    GET    /api/vehicles/:id          - Vehicle by ID
    GET    /api/search?make=Toyota    - Search vehicles
    GET    /api/featured               - Featured vehicles
    GET    /api/locations              - All locations
    GET    /api/stats                   - Statistics
    
    POST   /api/vehicles               - Add vehicle
    PUT    /api/vehicles/:id          - Update vehicle
    PATCH  /api/vehicles/:id          - Partial update
    DELETE /api/vehicles/:id          - Delete vehicle
    ────────────────────────────────────────────
    
    Press Ctrl+C to stop the server
    `);
});