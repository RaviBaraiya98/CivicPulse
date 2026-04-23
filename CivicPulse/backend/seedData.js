import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Issue from './models/Issue.js';

dotenv.config();

/**
 * ==========================================
 * SYNTHETIC DATASET GENERATION MODULE
 * ==========================================
 * 
 * PURPOSE:
 * Generate 1,000-10,000 realistic issue records for:
 * - Hotspot detection demonstration
 * - Analytics dashboard trends
 * - Clustering and risk scoring at scale
 * - Industry-realistic demos
 * 
 * PILOT GEOGRAPHIC SCOPE:
 * Anand City, Anand District, Gujarat, India
 * Lat: 22.5500° N, Lng: 72.9500° E
 * 
 * USAGE:
 * node seedData.js --count=5000
 * node seedData.js --count=1000 --reset
 */

// ==========================================
// GEOGRAPHIC BOUNDARIES - ANAND CITY
// ==========================================
const ANAND_ZONES = {
  'Zone A': {
    name: 'Central Anand',
    min_lat: 22.5450,
    max_lat: 22.5600,
    min_lng: 72.9400,
    max_lng: 72.9550,
    weight: 1.3 // Higher complaint density
  },
  'Zone B': {
    name: 'GIDC Area',
    min_lat: 22.5350,
    max_lat: 22.5500,
    min_lng: 72.9350,
    max_lng: 72.9500,
    weight: 1.2
  },
  'Zone C': {
    name: 'V.V. Nagar',
    min_lat: 22.5250,
    max_lat: 22.5400,
    min_lng: 72.9250,
    max_lng: 72.9400,
    weight: 1.0
  },
  'Zone D': {
    name: 'Railway Station Area',
    min_lat: 22.5500,
    max_lat: 22.5650,
    min_lng: 72.9500,
    max_lng: 72.9650,
    weight: 0.9
  },
  'Zone E': {
    name: 'Residential Outskirts',
    min_lat: 22.5150,
    max_lat: 22.5300,
    min_lng: 72.9150,
    max_lng: 72.9300,
    weight: 0.8 // Lower complaint density
  }
};

// ==========================================
// CATEGORY DISTRIBUTION (REALISTIC)
// ==========================================
const CATEGORY_DISTRIBUTION = [
  { category: 'pothole', percentage: 25 },
  { category: 'garbage-overflow', percentage: 20 },
  { category: 'streetlight-failure', percentage: 15 },
  { category: 'water-leakage', percentage: 15 },
  { category: 'drainage-issue', percentage: 15 },
  { category: 'road-damage', percentage: 10 }
];

// ==========================================
// SEVERITY RULES (CATEGORY-BASED)
// ==========================================
const SEVERITY_RULES = {
  'pothole': ['medium', 'medium', 'high', 'high'],
  'garbage-overflow': ['low', 'low', 'medium', 'medium'],
  'streetlight-failure': ['low', 'low', 'low', 'medium'],
  'water-leakage': ['medium', 'medium', 'high', 'critical'],
  'drainage-issue': ['medium', 'medium', 'high', 'high'],
  'road-damage': ['high', 'high', 'critical', 'critical']
};

// ==========================================
// STATUS DISTRIBUTION
// ==========================================
const STATUS_DISTRIBUTION = [
  { status: 'open', percentage: 35 },
  { status: 'inProgress', percentage: 30 },
  { status: 'resolved', percentage: 30 },
  { status: 'verified', percentage: 5 }
];

// ==========================================
// DESCRIPTION TEMPLATES
// ==========================================
const DESCRIPTION_TEMPLATES = {
  'pothole': [
    'Large pothole causing traffic disruption near {location}',
    'Deep pothole damaging vehicle tyres on {location}',
    'Multiple potholes on main road near {location}',
    'Dangerous pothole near school zone at {location}',
    'Pothole filled with water causing accidents at {location}'
  ],
  'garbage-overflow': [
    'Garbage bin overflowing for past 3 days at {location}',
    'Uncollected garbage causing hygiene issues near {location}',
    'Garbage accumulation blocking footpath at {location}',
    'Stray dogs scattering garbage at {location}',
    'Municipal bin full and smelling badly near {location}'
  ],
  'streetlight-failure': [
    'Street light not working since last week at {location}',
    'Multiple street lights off causing safety concerns near {location}',
    'Damaged street light pole at {location}',
    'Street light flickering and needs maintenance at {location}',
    'No street lighting making area unsafe after dark near {location}'
  ],
  'water-leakage': [
    'Major water pipeline leak wasting water at {location}',
    'Underground water leakage damaging road at {location}',
    'Continuous water leakage for 2 days near {location}',
    'Water supply line burst causing flooding at {location}',
    'Leaking water meter box at {location}'
  ],
  'drainage-issue': [
    'Blocked drain causing water accumulation at {location}',
    'Open drainage emitting foul smell near {location}',
    'Drainage overflow during rain at {location}',
    'Broken drainage cover creating safety hazard at {location}',
    'Clogged drainage needs urgent cleaning at {location}'
  ],
  'road-damage': [
    'Severe road damage affecting traffic at {location}',
    'Road surface completely damaged near {location}',
    'Construction debris blocking road at {location}',
    'Road subsidence creating large depression at {location}',
    'Broken road edge causing accidents near {location}'
  ]
};

// Location names for Anand City
const ANAND_LOCATIONS = [
  'GIDC Circle',
  'Town Hall',
  'Railway Station',
  'Bus Stand',
  'Collector Office',
  'Civil Hospital',
  'APMC Market',
  'V.V. Nagar Road',
  'Vidyanagar',
  'Anand-Sojitra Road',
  'Karamsad Road',
  'Bakrol Road',
  'Vallabh Vidyanagar',
  'Near Amul Dairy',
  'NDDB Campus',
  'Anand Agricultural University',
  'Sardar Patel University',
  'New Vallabh Vidyanagar',
  'Old Bus Stand',
  'Golden Plaza'
];

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/**
 * Generate random number between min and max
 */
function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

/**
 * Pick random element from array
 */
function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generate weighted random category
 */
function getRandomCategory() {
  const rand = Math.random() * 100;
  let cumulative = 0;
  
  for (const { category, percentage } of CATEGORY_DISTRIBUTION) {
    cumulative += percentage;
    if (rand <= cumulative) return category;
  }
  
  return 'pothole'; // Fallback
}

/**
 * Generate weighted random status
 */
function getRandomStatus() {
  const rand = Math.random() * 100;
  let cumulative = 0;
  
  for (const { status, percentage } of STATUS_DISTRIBUTION) {
    cumulative += percentage;
    if (rand <= cumulative) return status;
  }
  
  return 'open'; // Fallback
}

/**
 * Get severity based on category rules
 */
function getSeverityForCategory(category) {
  const severities = SEVERITY_RULES[category] || ['medium'];
  return randomChoice(severities);
}

/**
 * Generate random zone based on weights
 */
function getRandomZone() {
  const zones = Object.keys(ANAND_ZONES);
  const weights = zones.map(z => ANAND_ZONES[z].weight);
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  
  let rand = Math.random() * totalWeight;
  for (let i = 0; i < zones.length; i++) {
    rand -= weights[i];
    if (rand <= 0) return zones[i];
  }
  
  return zones[0]; // Fallback
}

/**
 * Generate random coordinates within zone
 * With optional clustering for hotspot creation
 */
function generateCoordinates(zone, clustered = false) {
  const { min_lat, max_lat, min_lng, max_lng } = ANAND_ZONES[zone];
  
  if (clustered && Math.random() < 0.3) {
    // 30% chance of clustering near hotspot centers
    const hotspot_lat = randomBetween(min_lat, max_lat);
    const hotspot_lng = randomBetween(min_lng, max_lng);
    const cluster_radius = 0.002; // ~200m radius
    
    return {
      latitude: hotspot_lat + randomBetween(-cluster_radius, cluster_radius),
      longitude: hotspot_lng + randomBetween(-cluster_radius, cluster_radius)
    };
  }
  
  return {
    latitude: randomBetween(min_lat, max_lat),
    longitude: randomBetween(min_lng, max_lng)
  };
}

/**
 * Generate timestamp with realistic distribution
 * Higher density in recent 7-30 days
 */
function generateTimestamp() {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
  
  const rand = Math.random();
  
  if (rand < 0.4) {
    // 40% in last 7 days
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return new Date(sevenDaysAgo.getTime() + Math.random() * (now - sevenDaysAgo));
  } else if (rand < 0.7) {
    // 30% in last 8-30 days
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return new Date(thirtyDaysAgo.getTime() + Math.random() * (sevenDaysAgo - thirtyDaysAgo));
  } else {
    // 30% in last 31-180 days
    return new Date(sixMonthsAgo.getTime() + Math.random() * (now - sixMonthsAgo));
  }
}

/**
 * Generate issue ID in format ISSUE-YYYY-XXXXX
 */
function generateIssueId(index, year) {
  const paddedIndex = String(index).padStart(5, '0');
  return `ISSUE-${year}-${paddedIndex}`;
}

/**
 * Generate description from template
 */
function generateDescription(category) {
  const templates = DESCRIPTION_TEMPLATES[category];
  const template = randomChoice(templates);
  const location = randomChoice(ANAND_LOCATIONS);
  return template.replace('{location}', location);
}

/**
 * Generate realistic status history based on current status and timestamp
 */
function generateStatusHistory(currentStatus, createdAt) {
  const history = [];
  const now = new Date();
  
  // Always start with 'open'
  history.push({
    status: 'open',
    updated_by: 'system',
    comment: 'Issue reported by citizen',
    timestamp: createdAt
  });
  
  if (currentStatus === 'open') {
    return history;
  }
  
  // Add 'inProgress' transition
  const daysSinceCreation = (now - createdAt) / (1000 * 60 * 60 * 24);
  const progressDays = Math.floor(Math.random() * Math.min(daysSinceCreation, 5)) + 1;
  const progressDate = new Date(createdAt.getTime() + progressDays * 24 * 60 * 60 * 1000);
  
  if (currentStatus !== 'open') {
    history.push({
      status: 'inProgress',
      updated_by: `admin_${String(Math.floor(Math.random() * 10) + 1).padStart(3, '0')}`,
      comment: 'Issue assigned to field team for inspection',
      timestamp: progressDate
    });
  }
  
  if (currentStatus === 'inProgress') {
    return history;
  }
  
  // Add 'resolved' transition
  const resolveDays = Math.floor(Math.random() * Math.min(daysSinceCreation - progressDays, 10)) + 2;
  const resolvedDate = new Date(progressDate.getTime() + resolveDays * 24 * 60 * 60 * 1000);
  
  if (currentStatus === 'resolved' || currentStatus === 'verified') {
    history.push({
      status: 'resolved',
      updated_by: `admin_${String(Math.floor(Math.random() * 10) + 1).padStart(3, '0')}`,
      comment: 'Issue resolved and work completed',
      timestamp: resolvedDate
    });
  }
  
  if (currentStatus === 'resolved') {
    return history;
  }
  
  // Add 'verified' transition
  const verifyDays = Math.floor(Math.random() * 3) + 1;
  const verifiedDate = new Date(resolvedDate.getTime() + verifyDays * 24 * 60 * 60 * 1000);
  
  if (currentStatus === 'verified') {
    history.push({
      status: 'verified',
      updated_by: 'supervisor',
      comment: 'Resolution verified and quality checked',
      timestamp: verifiedDate
    });
  }
  
  return history;
}

/**
 * Determine status based on timestamp (older = more likely resolved)
 */
function getStatusForTimestamp(timestamp) {
  const now = new Date();
  const daysSinceCreation = (now - timestamp) / (1000 * 60 * 60 * 24);
  
  if (daysSinceCreation < 7) {
    // Recent issues: mostly open or in progress
    const rand = Math.random();
    if (rand < 0.6) return 'open';
    if (rand < 0.9) return 'inProgress';
    return 'resolved';
  } else if (daysSinceCreation < 30) {
    // 1-4 weeks old: mix of statuses
    const rand = Math.random();
    if (rand < 0.3) return 'open';
    if (rand < 0.5) return 'inProgress';
    if (rand < 0.9) return 'resolved';
    return 'verified';
  } else {
    // Older issues: mostly resolved
    const rand = Math.random();
    if (rand < 0.1) return 'open';
    if (rand < 0.2) return 'inProgress';
    if (rand < 0.7) return 'resolved';
    return 'verified';
  }
}

/**
 * Generate single synthetic issue
 */
function generateIssue(index, year) {
  const category = getRandomCategory();
  const zone = getRandomZone();
  const coordinates = generateCoordinates(zone, true); // Enable clustering
  const createdAt = generateTimestamp();
  const status = getStatusForTimestamp(createdAt);
  const severity = getSeverityForCategory(category);
  
  return {
    issue_id: generateIssueId(index, year),
    category,
    description: generateDescription(category),
    latitude: coordinates.latitude,
    longitude: coordinates.longitude,
    zone,
    severity,
    status,
    image_url: null, // No images for synthetic data
    reported_by: `Citizen_${Math.floor(Math.random() * 1000) + 1}`,
    contact: null,
    upvotes: Math.floor(Math.random() * 20),
    assigned_department: status !== 'open' ? randomChoice(['PWD', 'Sanitation', 'Water Works', 'Electrical']) : null,
    status_history: generateStatusHistory(status, createdAt),
    createdAt,
    updatedAt: status !== 'open' ? new Date() : createdAt
  };
}

// ==========================================
// DATABASE OPERATIONS
// ==========================================

/**
 * Connect to MongoDB
 */
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

/**
 * Clear existing data (with confirmation)
 */
async function clearDatabase() {
  const count = await Issue.countDocuments();
  if (count > 0) {
    console.log(`⚠️  Found ${count} existing issues in database`);
    await Issue.deleteMany({});
    console.log('🗑️  Database cleared');
  }
}

/**
 * Seed database with synthetic data
 */
async function seedDatabase(count) {
  console.log('\n🌱 Starting synthetic data generation...');
  console.log(`📊 Target: ${count} issues for Anand City, Gujarat\n`);
  
  const year = new Date().getFullYear();
  const batchSize = 100; // Insert in batches
  const batches = Math.ceil(count / batchSize);
  
  const zoneStats = {};
  const categoryStats = {};
  const statusStats = {};
  
  for (let batch = 0; batch < batches; batch++) {
    const batchStart = batch * batchSize;
    const batchEnd = Math.min(batchStart + batchSize, count);
    const batchCount = batchEnd - batchStart;
    
    const issues = [];
    for (let i = batchStart; i < batchEnd; i++) {
      const issue = generateIssue(i + 1, year);
      issues.push(issue);
      
      // Track statistics
      zoneStats[issue.zone] = (zoneStats[issue.zone] || 0) + 1;
      categoryStats[issue.category] = (categoryStats[issue.category] || 0) + 1;
      statusStats[issue.status] = (statusStats[issue.status] || 0) + 1;
    }
    
    try {
      await Issue.insertMany(issues);
      const progress = Math.round((batchEnd / count) * 100);
      console.log(`✓ Batch ${batch + 1}/${batches} inserted (${batchEnd}/${count} issues - ${progress}%)`);
    } catch (error) {
      console.error(`❌ Error inserting batch ${batch + 1}:`, error.message);
    }
  }
  
  console.log('\n✅ Data seeding complete!\n');
  
  // Print summary
  console.log('═══════════════════════════════════════════════');
  console.log('📈 DATASET SUMMARY');
  console.log('═══════════════════════════════════════════════');
  console.log(`📍 Location: Anand City, Gujarat, India`);
  console.log(`📅 Time Range: Last 6 months with recent density`);
  console.log(`📊 Total Records Inserted: ${count}`);
  console.log('\n🗺️  ZONE DISTRIBUTION:');
  Object.keys(zoneStats).sort().forEach(zone => {
    const percentage = ((zoneStats[zone] / count) * 100).toFixed(1);
    console.log(`   ${zone}: ${zoneStats[zone]} issues (${percentage}%)`);
  });
  console.log('\n📋 CATEGORY DISTRIBUTION:');
  Object.keys(categoryStats).sort().forEach(category => {
    const percentage = ((categoryStats[category] / count) * 100).toFixed(1);
    console.log(`   ${category}: ${categoryStats[category]} issues (${percentage}%)`);
  });
  console.log('\n🔄 STATUS DISTRIBUTION:');
  Object.keys(statusStats).sort().forEach(status => {
    const percentage = ((statusStats[status] / count) * 100).toFixed(1);
    console.log(`   ${status}: ${statusStats[status]} issues (${percentage}%)`);
  });
  console.log('═══════════════════════════════════════════════\n');
}

// ==========================================
// COMMAND LINE INTERFACE
// ==========================================

async function main() {
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║   CIVICPULSE SYNTHETIC DATA GENERATOR         ║');
  console.log('║   Anand City, Gujarat - Pilot Deployment     ║');
  console.log('╚════════════════════════════════════════════════╝\n');
  
  // Parse command line arguments
  const args = process.argv.slice(2);
  let count = 5000; // Default
  let reset = false;
  
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--count=')) {
      count = parseInt(args[i].split('=')[1]);
    }
    if (args[i] === '--reset') {
      reset = true;
    }
  }
  
  // Validate count
  if (isNaN(count) || count < 1000 || count > 10000) {
    console.error('❌ Error: Count must be between 1,000 and 10,000');
    console.log('Usage: node seedData.js --count=5000 [--reset]');
    process.exit(1);
  }
  
  try {
    // Connect to database
    await connectDB();
    
    // Clear database if reset flag is set
    if (reset) {
      await clearDatabase();
    } else {
      const existingCount = await Issue.countDocuments();
      if (existingCount > 0) {
        console.log(`\n⚠️  Warning: Database contains ${existingCount} existing issues`);
        console.log('Use --reset flag to clear before seeding\n');
        console.log('Exiting to prevent duplicates...');
        process.exit(0);
      }
    }
    
    // Seed database
    await seedDatabase(count);
    
    console.log('🎉 Synthetic dataset generation successful!');
    console.log('🚀 Ready for hotspot detection, analytics, and clustering\n');
    
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('👋 Database connection closed\n');
  }
}

// ==========================================
// EXECUTE
// ==========================================

main();
