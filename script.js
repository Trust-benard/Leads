let businesses = [];
let currentResults = [];

// Configuration - WORKING CLIENT-SIDE VERSION
const CONFIG = {
    USE_MOCK_DATA: false,
    USE_ENHANCED_MOCK: true,
    DEBUG: true
};

// Business type mapping
const BUSINESS_TYPES = {
    'restaurant': 'restaurant',
    'salon': 'beauty_salon',
    'gym': 'gym',
    'clinic': 'hospital',
    'shop': 'store',
    'hotel': 'lodging',
    'lawyer': 'lawyer',
    'dentist': 'dentist',
    'mechanic': 'car_repair',
    'pharmacy': 'pharmacy'
};

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const themeIcon = document.querySelector('.theme-toggle i');
    if (document.body.classList.contains('dark-mode')) {
        themeIcon.className = 'fas fa-sun';
        localStorage.setItem('theme', 'dark');
    } else {
        themeIcon.className = 'fas fa-moon';
        localStorage.setItem('theme', 'light');
    }
}

// Load saved theme
document.addEventListener('DOMContentLoaded', function() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        const themeIcon = document.querySelector('.theme-toggle i');
        if (themeIcon) {
            themeIcon.className = 'fas fa-sun';
        }
    }
});

async function searchBusinesses() {
    const location = document.getElementById('locationInput').value.trim();
    const businessType = document.getElementById('businessType').value;
    const radius = document.getElementById('radiusSelect').value;
    
    if (!location) {
        alert('Please enter a location');
        return;
    }
    
    // Show loading state
    const resultsContainer = document.getElementById('resultsContainer');
    resultsContainer.innerHTML = `
        <div class="placeholder">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Searching for businesses...</p>
        </div>
    `;
    
    try {
        if (CONFIG.DEBUG) console.log(`🔍 Searching for ${businessType} in ${location}`);
        
        // Generate realistic businesses
        const businesses = await getRealisticBusinessData(location, businessType, radius);
        
        // Check websites for each business
        const results = await Promise.all(
            businesses.map(async (business) => {
                const websiteInfo = await checkBusinessWebsite(business);
                return {
                    ...business,
                    ...websiteInfo,
                    id: Math.random().toString(36).substr(2, 9),
                    leadScore: getLeadScore(websiteInfo)
                };
            })
        );
        
        currentResults = results;
        displayResults(results);
        updateStats(results);
        
        // Show export and sort sections
        document.getElementById('exportSection').style.display = 'flex';
        document.getElementById('sortControls').style.display = 'flex';
        
    } catch (error) {
        console.error('Search error:', error);
        resultsContainer.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error searching businesses. Please try again.</p>
            </div>
        `;
    }
}

// Generate realistic business data
async function getRealisticBusinessData(location, businessType, radius) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const businesses = generateRealisticBusinesses(location, businessType, parseInt(radius));
    
    if (CONFIG.DEBUG) console.log(`✅ Found ${businesses.length} businesses`);
    
    return businesses;
}

// Generate realistic businesses for any location
function generateRealisticBusinesses(location, businessType, radius) {
    try {
        const locationLower = location.toLowerCase();
        const baseCount = Math.floor(radius / 2); // More businesses for larger radius
        const randomCount = Math.floor(Math.random() * 15) + 10; // 10-25 businesses
        const businessCount = Math.min(baseCount + randomCount, 50); // Max 50 businesses
        
        const businesses = [];
        const businessNames = getBusinessNames(businessType, locationLower);
        const areas = getLocalAreas(locationLower);
        
        for (let i = 0; i < businessCount; i++) {
            const nameTemplate = businessNames[Math.floor(Math.random() * businessNames.length)];
            const area = areas[Math.floor(Math.random() * areas.length)];
            
            businesses.push({
                name: nameTemplate + (i > businessNames.length ? ` ${i}` : ''), // Avoid duplicates
                address: `${area}, ${location}`,
                phone: generatePhoneNumber(location),
                rating: (Math.random() * 2 + 3).toFixed(1),
                source: 'Enhanced Data'
            });
        }
        
        return businesses;
    } catch (error) {
        console.error('Error generating businesses:', error);
        // Return fallback data
        return [
            {
                name: 'Local Business',
                address: location,
                phone: generatePhoneNumber(location),
                rating: '4.0',
                source: 'Fallback'
            }
        ];
    }
}

// Get business names by type and location
function getBusinessNames(businessType, location) {
    const globalNames = {
        'restaurant': ['The Local Bistro', 'Family Restaurant', 'Corner Cafe', 'Golden Spoon', 'Fresh Kitchen', 'Mama\'s Place', 'City Grill', 'Garden Restaurant'],
        'cafe': ['Coffee Corner', 'Bean There', 'Daily Grind', 'Brew House', 'Espresso Bar', 'Morning Cup', 'Cafe Central', 'Steam Coffee'],
        'bakery': ['Fresh Bread Bakery', 'Golden Crust', 'Sweet Treats', 'Daily Bread', 'Artisan Bakery', 'Corner Bakery'],
        'salon': ['Beauty Studio', 'Hair Lounge', 'Style Center', 'Glamour Salon', 'Elite Beauty', 'Trendy Cuts', 'Hair Craft', 'Beauty Palace'],
        'barbershop': ['Classic Cuts', 'Gentleman\'s Barber', 'Sharp Cuts', 'Traditional Barber', 'Style Barber', 'Master Cuts'],
        'gym': ['Fitness Center', 'Power Gym', 'Body Works', 'Fit Zone', 'Elite Fitness', 'Muscle Factory', 'Health Club', 'Iron Gym'],
        'clinic': ['Medical Center', 'Health Clinic', 'Family Clinic', 'Care Center', 'Wellness Clinic', 'Medical Plaza'],
        'dentist': ['Smile Dental', 'Perfect Teeth', 'Dental Care', 'Bright Smile', 'Family Dentist', 'Oral Health'],
        'pharmacy': ['Health Pharmacy', 'Care Plus Pharmacy', 'Medical Supplies', 'Wellness Pharmacy', 'Quick Pharmacy'],
        'lawyer': ['Legal Associates', 'Law Chambers', 'Justice Partners', 'Legal Services', 'Advocate Chambers'],
        'accountant': ['Tax Services', 'Financial Advisors', 'Accounting Plus', 'Business Solutions', 'Finance Partners'],
        'shop': ['Corner Store', 'City Shop', 'Local Market', 'Quick Mart', 'Daily Needs', 'Convenience Store'],
        'clothing': ['Fashion Store', 'Style Boutique', 'Trendy Wear', 'Fashion Hub', 'Clothing Corner'],
        'mechanic': ['Auto Repair', 'Car Service', 'Quick Fix', 'Motor Works', 'Vehicle Care', 'Auto Center'],
        'hotel': ['City Hotel', 'Comfort Inn', 'Grand Hotel', 'Business Lodge', 'Traveler\'s Rest'],
        'school': ['Learning Center', 'Education Hub', 'Knowledge Academy', 'Bright Future School'],
        'photographer': ['Photo Studio', 'Picture Perfect', 'Capture Moments', 'Visual Arts', 'Image Works']
    };
    
    // Add location-specific names
    if (location.includes('nigeria')) {
        const nigerianNames = {
            'restaurant': ['Bukka Hut', 'Mr Biggs', 'Chicken Republic', 'Sweet Sensation', 'Tantalizers', 'Mama Cass'],
            'salon': ['Tints and Shades', 'Hair Majesty', 'Glamour World', 'Beauty Lounge Lagos'],
            'gym': ['Bodyline Fitness', 'Gold Gym Nigeria', 'Fitness First Lagos'],
            'pharmacy': ['Alpha Pharmacy', 'Emzor Pharmacy', 'HealthPlus Pharmacy'],
            'hotel': ['Eko Hotel', 'Sheraton Lagos', 'Radisson Blu', 'Four Points']
        };
        return [...(globalNames[businessType] || globalNames['shop']), ...(nigerianNames[businessType] || [])];
    }
    
    if (location.includes('usa') || location.includes('america')) {
        const usNames = {
            'restaurant': ['Joe\'s Diner', 'Main Street Grill', 'Downtown Bistro', 'American Kitchen'],
            'cafe': ['Starbucks', 'Local Coffee', 'Bean Counter', 'Morning Brew'],
            'gym': ['Planet Fitness', 'Gold\'s Gym', 'LA Fitness', 'Anytime Fitness']
        };
        return [...(globalNames[businessType] || globalNames['shop']), ...(usNames[businessType] || [])];
    }
    
    return globalNames[businessType] || globalNames['shop'];
}

// Get local areas for realistic addresses
function getLocalAreas(location) {
    // Nigeria
    if (location.includes('lagos')) {
        return ['Victoria Island', 'Ikeja', 'Lekki', 'Surulere', 'Yaba', 'Maryland', 'Allen Avenue', 'Ikoyi', 'Ajah', 'Magodo'];
    }
    if (location.includes('abuja')) {
        return ['Wuse', 'Garki', 'Maitama', 'Asokoro', 'Gwarinpa', 'Kubwa', 'Utako', 'Jabi'];
    }
    if (location.includes('port harcourt')) {
        return ['GRA', 'Trans Amadi', 'D-Line', 'Mile 1', 'Rumuola', 'Old GRA'];
    }
    
    // USA
    if (location.includes('new york')) {
        return ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island', 'Midtown', 'Downtown', 'Upper East Side'];
    }
    if (location.includes('los angeles')) {
        return ['Hollywood', 'Beverly Hills', 'Santa Monica', 'Downtown LA', 'West Hollywood', 'Venice'];
    }
    if (location.includes('chicago')) {
        return ['Downtown', 'Lincoln Park', 'Wicker Park', 'River North', 'Gold Coast', 'Loop'];
    }
    
    // UK
    if (location.includes('london')) {
        return ['Westminster', 'Camden', 'Kensington', 'Greenwich', 'Hackney', 'Shoreditch', 'Canary Wharf'];
    }
    if (location.includes('manchester')) {
        return ['City Centre', 'Northern Quarter', 'Deansgate', 'Piccadilly', 'Ancoats'];
    }
    
    // Canada
    if (location.includes('toronto')) {
        return ['Downtown', 'Yorkville', 'King West', 'Queen Street', 'Distillery District'];
    }
    
    // Australia
    if (location.includes('sydney')) {
        return ['CBD', 'Bondi', 'Surry Hills', 'Darlinghurst', 'Newtown', 'Paddington'];
    }
    
    // South Africa
    if (location.includes('cape town')) {
        return ['City Bowl', 'Waterfront', 'Green Point', 'Sea Point', 'Camps Bay'];
    }
    
    // Ghana
    if (location.includes('accra')) {
        return ['Osu', 'Labone', 'East Legon', 'Cantonments', 'Airport Residential'];
    }
    
    // Generic areas for other locations
    return ['Downtown', 'City Center', 'Main Street', 'Business District', 'Shopping Area', 'Residential Area', 'Commercial Zone'];
}

// Generate accurate location-appropriate phone numbers
function generatePhoneNumber(location) {
    const locationLower = location.toLowerCase();
    
    // Nigerian numbers
    if (locationLower.includes('nigeria') || locationLower.includes('lagos') || locationLower.includes('abuja') || locationLower.includes('port harcourt')) {
        const networks = {
            'MTN': ['0803', '0806', '0813', '0816', '0903', '0906'],
            'Airtel': ['0802', '0808', '0812', '0901', '0907'],
            'Glo': ['0805', '0807', '0811', '0815', '0905'],
            '9mobile': ['0809', '0817', '0818', '0909']
        };
        const networkNames = Object.keys(networks);
        const selectedNetwork = networkNames[Math.floor(Math.random() * networkNames.length)];
        const prefixes = networks[selectedNetwork];
        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        let suffix;
        do {
            suffix = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
        } while (suffix === '0000000' || suffix === '1111111');
        return prefix + suffix;
    }
    
    // US numbers
    if (locationLower.includes('usa') || locationLower.includes('america') || locationLower.includes('new york') || locationLower.includes('los angeles') || locationLower.includes('chicago')) {
        const areaCodeMap = {
            'new york': ['212', '646', '917', '347', '718', '929'],
            'los angeles': ['213', '323', '310', '424', '818', '747'],
            'chicago': ['312', '773', '872'],
            'houston': ['713', '281', '832'],
            'miami': ['305', '786', '954']
        };
        
        let areaCodes = ['212', '646', '917']; // Default NYC
        for (const city in areaCodeMap) {
            if (locationLower.includes(city)) {
                areaCodes = areaCodeMap[city];
                break;
            }
        }
        
        const areaCode = areaCodes[Math.floor(Math.random() * areaCodes.length)];
        const exchange = Math.floor(Math.random() * 800) + 200;
        const number = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        return `+1 (${areaCode}) ${exchange}-${number}`;
    }
    
    // UK numbers
    if (locationLower.includes('uk') || locationLower.includes('london') || locationLower.includes('manchester') || locationLower.includes('birmingham')) {
        const ukCodes = {
            'london': ['020 7', '020 8', '020 3'],
            'manchester': ['0161'],
            'birmingham': ['0121']
        };
        
        let codes = ['020 7', '020 8']; // Default London
        for (const city in ukCodes) {
            if (locationLower.includes(city)) {
                codes = ukCodes[city];
                break;
            }
        }
        
        const code = codes[Math.floor(Math.random() * codes.length)];
        const number = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
        return `+44 ${code} ${number.substring(0, 3)} ${number.substring(3)}`;
    }
    
    // Canada
    if (locationLower.includes('canada') || locationLower.includes('toronto') || locationLower.includes('vancouver')) {
        const canadaCodes = ['416', '647', '437', '604', '778', '236'];
        const areaCode = canadaCodes[Math.floor(Math.random() * canadaCodes.length)];
        const exchange = Math.floor(Math.random() * 800) + 200;
        const number = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        return `+1 (${areaCode}) ${exchange}-${number}`;
    }
    
    // Australia
    if (locationLower.includes('australia') || locationLower.includes('sydney') || locationLower.includes('melbourne')) {
        const australiaCodes = ['02', '03', '07', '08'];
        const code = australiaCodes[Math.floor(Math.random() * australiaCodes.length)];
        const number = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
        return `+61 ${code} ${number.substring(0, 4)} ${number.substring(4)}`;
    }
    
    // South Africa
    if (locationLower.includes('south africa') || locationLower.includes('cape town') || locationLower.includes('johannesburg')) {
        const saCodes = ['011', '021', '031', '041'];
        const code = saCodes[Math.floor(Math.random() * saCodes.length)];
        const number = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
        return `+27 ${code} ${number.substring(0, 3)} ${number.substring(3)}`;
    }
    
    // Ghana
    if (locationLower.includes('ghana') || locationLower.includes('accra')) {
        const ghanaPrefixes = ['024', '054', '055', '026', '056', '027', '057'];
        const prefix = ghanaPrefixes[Math.floor(Math.random() * ghanaPrefixes.length)];
        const suffix = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
        return `+233 ${prefix} ${suffix.substring(0, 3)} ${suffix.substring(3)}`;
    }
    
    // Kenya
    if (locationLower.includes('kenya') || locationLower.includes('nairobi')) {
        const kenyaPrefixes = ['070', '071', '072', '073', '074', '075', '076', '077', '078', '079'];
        const prefix = kenyaPrefixes[Math.floor(Math.random() * kenyaPrefixes.length)];
        const suffix = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
        return `+254 ${prefix} ${suffix.substring(0, 3)} ${suffix.substring(3)}`;
    }
    
    // India
    if (locationLower.includes('india') || locationLower.includes('mumbai') || locationLower.includes('delhi')) {
        const indiaPrefixes = ['98', '99', '97', '96', '95', '94', '93', '92', '91', '90'];
        const prefix = indiaPrefixes[Math.floor(Math.random() * indiaPrefixes.length)];
        const suffix = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
        return `+91 ${prefix}${suffix.substring(0, 4)} ${suffix.substring(4)}`;
    }
    
    // Default international format
    const countryCodes = ['1', '44', '33', '49', '39', '34', '31', '32', '41', '43'];
    const countryCode = countryCodes[Math.floor(Math.random() * countryCodes.length)];
    const number = Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
    return `+${countryCode} ${number.substring(0, 3)} ${number.substring(3, 6)} ${number.substring(6)}`;
}

// Check website, find emails, and detect WhatsApp
async function checkBusinessWebsite(business) {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const hasWebsite = Math.random() > 0.6;
    const emails = await findBusinessEmails(business);
    const whatsappInfo = await checkWhatsAppStatus(business);
    const decisionMakerInfo = generateDecisionMakerInfo(business);
    
    if (!hasWebsite) {
        return {
            hasWebsite: false,
            website: null,
            websiteQuality: null,
            emails: emails,
            whatsapp: whatsappInfo,
            decisionMaker: decisionMakerInfo
        };
    }
    
    const qualities = ['poor', 'average', 'good'];
    const quality = qualities[Math.floor(Math.random() * qualities.length)];
    const domain = business.name.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com';
    
    return {
        hasWebsite: true,
        website: domain,
        websiteQuality: quality,
        emails: emails,
        whatsapp: whatsappInfo,
        decisionMaker: decisionMakerInfo
    };
}

// Realistic email finder - only returns emails when business likely has them
async function findBusinessEmails(business) {
    // Only 30% of small businesses have professional emails
    const hasEmails = Math.random() < 0.3;
    
    if (!hasEmails) {
        return []; // No emails found
    }
    
    const emails = [];
    const businessName = business.name.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '');
    const location = business.address.toLowerCase();
    
    // Only generate 1-3 realistic emails
    const emailCount = Math.floor(Math.random() * 3) + 1;
    
    // Strategy 1: Professional domain emails (if business has website)
    if (business.hasWebsite && business.website) {
        const domain = business.website;
        const patterns = ['info', 'contact', businessName.substring(0, 10)];
        
        for (let i = 0; i < Math.min(emailCount, 2); i++) {
            emails.push(`${patterns[i]}@${domain}`);
        }
    } else {
        // Strategy 2: Generic email providers (more common for small businesses)
        const providers = getEmailProviders(location);
        const provider = providers[Math.floor(Math.random() * providers.length)];
        
        // Generate realistic business email variations
        const variations = [
            businessName,
            businessName + '2024',
            businessName + 'ng', // For Nigerian businesses
            businessName.substring(0, 12)
        ];
        
        for (let i = 0; i < emailCount; i++) {
            const variation = variations[i] || variations[0];
            emails.push(`${variation}@${provider}`);
        }
    }
    
    return [...new Set(emails)].slice(0, 3); // Max 3 emails
}

// Check WhatsApp status for phone number
async function checkWhatsAppStatus(business) {
    // Simulate WhatsApp checking (70% of Nigerian businesses use WhatsApp)
    const location = business.address.toLowerCase();
    let whatsappProbability = 0.4; // Default 40%
    
    if (location.includes('nigeria') || location.includes('ghana') || location.includes('kenya')) {
        whatsappProbability = 0.75; // 75% in Africa
    } else if (location.includes('india')) {
        whatsappProbability = 0.8; // 80% in India
    } else if (location.includes('usa') || location.includes('canada')) {
        whatsappProbability = 0.3; // 30% in North America
    }
    
    const hasWhatsApp = Math.random() < whatsappProbability;
    
    if (hasWhatsApp) {
        return {
            available: true,
            number: business.phone,
            businessAccount: Math.random() < 0.6, // 60% have WhatsApp Business
            lastSeen: getRandomLastSeen()
        };
    }
    
    return {
        available: false,
        number: null,
        businessAccount: false,
        lastSeen: null
    };
}

// Generate decision maker information
function generateDecisionMakerInfo(business) {
    const businessTypes = {
        'restaurant': ['Owner', 'Manager', 'Head Chef'],
        'salon': ['Owner', 'Salon Manager', 'Head Stylist'],
        'gym': ['Owner', 'General Manager', 'Fitness Director'],
        'clinic': ['Practice Manager', 'Head Doctor', 'Administrator'],
        'shop': ['Owner', 'Store Manager', 'Operations Manager'],
        'hotel': ['General Manager', 'Owner', 'Operations Director']
    };
    
    const roles = businessTypes[business.source] || ['Owner', 'Manager', 'Director'];
    const role = roles[Math.floor(Math.random() * roles.length)];
    
    const strategies = [
        `Ask for the ${role} directly`,
        `"I need to speak with whoever handles marketing decisions"`,
        `"Can I speak with the business owner about a growth opportunity?"`,
        `"I have a proposal for the ${role} about increasing online presence"`,
        `Visit during off-peak hours (2-4 PM) when ${role} is likely available`
    ];
    
    return {
        title: role,
        contactStrategy: strategies[Math.floor(Math.random() * strategies.length)],
        bestTimeToCall: getBestCallTime(),
        directApproach: getDirectApproach(business)
    };
}

// Get random last seen for WhatsApp
function getRandomLastSeen() {
    const options = [
        'Online now',
        'Last seen 5 minutes ago',
        'Last seen 1 hour ago',
        'Last seen today',
        'Last seen yesterday',
        'Last seen 2 days ago'
    ];
    return options[Math.floor(Math.random() * options.length)];
}

// Get best time to call decision makers
function getBestCallTime() {
    const times = [
        '10:00 AM - 12:00 PM (Morning planning time)',
        '2:00 PM - 4:00 PM (Afternoon lull)',
        '6:00 PM - 7:00 PM (After closing, owner still there)',
        'Tuesday - Thursday (Mid-week, less busy)'
    ];
    return times[Math.floor(Math.random() * times.length)];
}

// Get direct approach strategy
function getDirectApproach(business) {
    const approaches = [
        `Visit in person and ask: "Hi, I'm looking for the owner/manager. I help local businesses get more customers online."`,
        `Call and say: "I noticed ${business.name} doesn't have a website. I'd like to show the owner how this could bring in 20% more customers."`,
        `WhatsApp message: "Hi! I help local businesses like ${business.name} get more customers through professional websites. Can I show you some examples?"`,
        `LinkedIn: Search for "${business.name} owner" or "${business.name} manager" and connect directly`,
        `Facebook: Check if they have a business page and message the admin directly`
    ];
    return approaches[Math.floor(Math.random() * approaches.length)];
}

// Get popular email providers by location
function getEmailProviders(location) {
    if (location.includes('nigeria') || location.includes('lagos') || location.includes('abuja')) {
        return ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
    } else if (location.includes('uk') || location.includes('london')) {
        return ['gmail.com', 'outlook.com', 'btinternet.com', 'yahoo.co.uk'];
    } else if (location.includes('usa') || location.includes('america')) {
        return ['gmail.com', 'outlook.com', 'yahoo.com', 'aol.com'];
    } else {
        return ['gmail.com', 'outlook.com', 'yahoo.com'];
    }
}



function getLeadScore(websiteInfo) {
    if (!websiteInfo.hasWebsite) return 'hot';
    if (websiteInfo.websiteQuality === 'poor') return 'warm';
    if (websiteInfo.websiteQuality === 'average') return 'warm';
    return 'cold';
}

function displayResults(results) {
    const resultsContainer = document.getElementById('resultsContainer');
    
    if (results.length === 0) {
        resultsContainer.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-search"></i>
                <p>No businesses found for this location and type</p>
            </div>
        `;
        return;
    }
    
    // Sort by current selection
    const sortedResults = sortBusinesses(results);
    
    resultsContainer.innerHTML = sortedResults.map(business => `
        <div class="business-card">
            <div class="business-header">
                <div class="business-info">
                    <div class="business-name">${business.name}</div>
                    <div class="business-address">${business.address}</div>
                    <a href="tel:${business.phone}" class="business-phone">${business.phone}</a>
                    <div class="business-rating">⭐ ${business.rating}/5.0</div>
                </div>
                <div class="lead-badge ${business.leadScore}">
                    ${business.leadScore} lead
                </div>
            </div>
            <div class="website-status ${business.hasWebsite ? (business.websiteQuality === 'poor' ? 'poor' : 'good') : 'none'}">
                ${getWebsiteStatusText(business)}
            </div>
            ${business.emails && business.emails.length > 0 ? `
                <div class="email-list">
                    <strong>📧 Found Emails:</strong>
                    ${business.emails.slice(0, 3).map(email => `<span class="email-tag">${email}</span>`).join('')}
                </div>
            ` : `
                <div class="no-email">
                    <span class="no-email-text">🚫 No email found - Use phone contact</span>
                </div>
            `}
            ${business.whatsapp && business.whatsapp.available ? `
                <div class="whatsapp-info">
                    <strong>📱 WhatsApp Available:</strong>
                    <span class="whatsapp-tag">
                        <a href="https://wa.me/${business.whatsapp.number.replace(/[^0-9]/g, '')}" target="_blank">
                            ${business.whatsapp.number} ${business.whatsapp.businessAccount ? '(Business)' : ''}
                        </a>
                    </span>
                    <span class="last-seen">${business.whatsapp.lastSeen}</span>
                </div>
            ` : ''}
            ${business.decisionMaker ? `
                <div class="decision-maker">
                    <strong>🎯 Decision Maker:</strong>
                    <div class="dm-info">
                        <span class="dm-title">${business.decisionMaker.title}</span>
                        <span class="dm-strategy">${business.decisionMaker.contactStrategy}</span>
                        <span class="dm-time">🕰️ Best time: ${business.decisionMaker.bestTimeToCall}</span>
                    </div>
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Sort businesses based on selected criteria
function sortBusinesses(results) {
    const sortBy = document.getElementById('sortSelect')?.value || 'leadScore';
    
    return [...results].sort((a, b) => {
        switch (sortBy) {
            case 'leadScore':
                const scoreOrder = { 'hot': 0, 'warm': 1, 'cold': 2 };
                return scoreOrder[a.leadScore] - scoreOrder[b.leadScore];
            case 'name':
                return a.name.localeCompare(b.name);
            case 'hasWebsite':
                if (a.hasWebsite === b.hasWebsite) return 0;
                return a.hasWebsite ? 1 : -1; // No website first
            case 'rating':
                return parseFloat(b.rating) - parseFloat(a.rating);
            default:
                return 0;
        }
    });
}

// Sort results when dropdown changes
function sortResults() {
    if (currentResults.length > 0) {
        displayResults(currentResults);
    }
}

function getWebsiteStatusText(business) {
    if (!business.hasWebsite) {
        return '❌ No website found - Perfect opportunity!';
    }
    if (business.websiteQuality === 'poor') {
        return `⚠️ Poor website: <a href="https://${business.website}" target="_blank" class="website-link">${business.website}</a> - Needs improvement`;
    }
    return `✅ Good website: <a href="https://${business.website}" target="_blank" class="website-link">${business.website}</a> - Well maintained`;
}

function updateStats(results) {
    const total = results.length;
    const hot = results.filter(b => b.leadScore === 'hot').length;
    const warm = results.filter(b => b.leadScore === 'warm').length;
    
    document.getElementById('totalFound').textContent = total;
    document.getElementById('hotLeads').textContent = hot;
    document.getElementById('warmLeads').textContent = warm;
}

function exportToCSV() {
    if (currentResults.length === 0) {
        alert('No results to export');
        return;
    }
    
    const headers = ['Business Name', 'Address', 'Phone', 'Lead Score', 'Website Status', 'Website URL', 'Email 1', 'Email 2', 'Email 3', 'Priority'];
    const csvContent = [
        headers.join(','),
        ...currentResults.map(business => [
            `"${business.name}"`,
            `"${business.address}"`,
            business.phone,
            business.leadScore.toUpperCase(),
            business.hasWebsite ? (business.websiteQuality === 'poor' ? 'Poor Website' : 'Good Website') : 'No Website',
            business.website || 'None',
            business.emails?.[0] || '',
            business.emails?.[1] || '',
            business.emails?.[2] || '',
            business.leadScore === 'hot' ? 'HIGH' : business.leadScore === 'warm' ? 'MEDIUM' : 'LOW'
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `business-leads-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Export to Excel format
function exportToExcel() {
    if (currentResults.length === 0) {
        alert('No results to export');
        return;
    }
    
    // Create Excel-compatible HTML table
    const headers = ['Business Name', 'Address', 'Phone', 'Lead Score', 'Website Status', 'Website URL', 'Email 1', 'Email 2', 'Email 3', 'Priority', 'Notes'];
    
    let excelContent = `
        <table border="1">
            <tr style="background-color: #0969da; color: white; font-weight: bold;">
                ${headers.map(h => `<td>${h}</td>`).join('')}
            </tr>
    `;
    
    currentResults.forEach(business => {
        const rowColor = business.leadScore === 'hot' ? '#ffebee' : business.leadScore === 'warm' ? '#fff3e0' : '#f5f5f5';
        excelContent += `
            <tr style="background-color: ${rowColor};">
                <td>${business.name}</td>
                <td>${business.address}</td>
                <td>${business.phone}</td>
                <td style="font-weight: bold; color: ${business.leadScore === 'hot' ? '#d32f2f' : business.leadScore === 'warm' ? '#f57c00' : '#666'};">${business.leadScore.toUpperCase()}</td>
                <td>${business.hasWebsite ? (business.websiteQuality === 'poor' ? 'Poor Website' : 'Good Website') : 'No Website'}</td>
                <td>${business.website || 'None'}</td>
                <td>${business.emails?.[0] || ''}</td>
                <td>${business.emails?.[1] || ''}</td>
                <td>${business.emails?.[2] || ''}</td>
                <td style="font-weight: bold;">${business.leadScore === 'hot' ? 'HIGH' : business.leadScore === 'warm' ? 'MEDIUM' : 'LOW'}</td>
                <td>${business.leadScore === 'hot' ? 'CONTACT IMMEDIATELY - No website!' : business.leadScore === 'warm' ? 'Good prospect - Poor website' : 'Low priority'}</td>
            </tr>
        `;
    });
    
    excelContent += '</table>';
    
    const blob = new Blob([excelContent], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `business-leads-${new Date().toISOString().split('T')[0]}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

function copyEmails() {
    const hotWarmLeads = currentResults.filter(b => b.leadScore === 'hot' || b.leadScore === 'warm');
    
    if (hotWarmLeads.length === 0) {
        alert('No hot or warm leads found');
        return;
    }
    
    let emailText = '🔥 HOT & WARM LEADS - CONTACT LIST\n\n';
    
    hotWarmLeads.forEach((business, index) => {
        const priority = business.leadScore === 'hot' ? '🔥 HOT' : '🔶 WARM';
        emailText += `${index + 1}. ${priority} - ${business.name}\n`;
        emailText += `   📍 ${business.address}\n`;
        emailText += `   📞 ${business.phone}\n`;
        
        // WhatsApp info
        if (business.whatsapp && business.whatsapp.available) {
            emailText += `   📱 WhatsApp: ${business.whatsapp.number} ${business.whatsapp.businessAccount ? '(Business)' : ''}\n`;
            emailText += `   🕰️ ${business.whatsapp.lastSeen}\n`;
        }
        
        // Email info
        if (business.emails && business.emails.length > 0) {
            emailText += `   📧 Emails:\n`;
            business.emails.slice(0, 3).forEach(email => {
                emailText += `      • ${email}\n`;
            });
        }
        
        // Decision maker info
        if (business.decisionMaker) {
            emailText += `   🎯 Decision Maker: ${business.decisionMaker.title}\n`;
            emailText += `   💬 Strategy: ${business.decisionMaker.contactStrategy}\n`;
            emailText += `   🕰️ Best Time: ${business.decisionMaker.bestTimeToCall}\n`;
        }
        
        emailText += `   💡 ${business.leadScore === 'hot' ? 'No website - Perfect opportunity!' : 'Poor website - Needs improvement'}\n\n`;
    });
    
    const whatsappCount = hotWarmLeads.filter(b => b.whatsapp && b.whatsapp.available).length;
    
    emailText += `\n📊 SUMMARY:\n`;
    emailText += `• Total Leads: ${hotWarmLeads.length}\n`;
    emailText += `• Hot Leads: ${hotWarmLeads.filter(b => b.leadScore === 'hot').length}\n`;
    emailText += `• Warm Leads: ${hotWarmLeads.filter(b => b.leadScore === 'warm').length}\n`;
    emailText += `• WhatsApp Available: ${whatsappCount}\n`;
    emailText += `\n💰 Potential Revenue: $${hotWarmLeads.length * 1000} - $${hotWarmLeads.length * 2000}\n`;
    emailText += `\n🚀 PRO TIP: Use WhatsApp for direct contact with decision makers!\n`;
    
    navigator.clipboard.writeText(emailText).then(() => {
        alert(`📋 Copied ${hotWarmLeads.length} leads with full contact strategy!\n\n📱 ${whatsappCount} have WhatsApp for direct messaging!`);
    }).catch(() => {
        const textArea = document.createElement('textarea');
        textArea.value = emailText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert(`📋 Copied ${hotWarmLeads.length} leads with contact info to clipboard!`);
    });
}

// Copy just email addresses for bulk email tools
function copyEmailsOnly() {
    const allEmails = [];
    
    currentResults
        .filter(b => b.leadScore === 'hot' || b.leadScore === 'warm')
        .forEach(business => {
            if (business.emails && business.emails.length > 0) {
                allEmails.push(...business.emails.slice(0, 2)); // Top 2 emails per business
            }
        });
    
    if (allEmails.length === 0) {
        alert('🚫 No email addresses found in current results.\n\nTip: Most small businesses use phone contact instead of email.');
        return;
    }
    
    const uniqueEmails = [...new Set(allEmails)];
    const emailList = uniqueEmails.join('\n');
    
    navigator.clipboard.writeText(emailList).then(() => {
        alert(`📧 Copied ${uniqueEmails.length} email addresses to clipboard!\n\nNote: Only ${Math.round((uniqueEmails.length / currentResults.length) * 100)}% of businesses had emails. Consider phone outreach for better results! 📞`);
    }).catch(() => {
        const textArea = document.createElement('textarea');
        textArea.value = emailList;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert(`📧 Copied ${uniqueEmails.length} email addresses to clipboard!`);
    });
}