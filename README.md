# Local Business Lead Generator

A powerful tool to find local businesses without websites and turn them into web development opportunities.

## 🚀 Quick Start

1. **Demo Mode**: Works immediately with sample data
2. **Production Mode**: Requires Google Places API key for real data

## 🔧 Setup for Real Data

### Step 1: Get Google Places API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Places API** and **Geocoding API**
4. Create credentials → API Key
5. Restrict API key to your domain (optional but recommended)

### Step 2: Configure API Key

Open `script.js` and update:
```javascript
const CONFIG = {
    GOOGLE_PLACES_API_KEY: 'YOUR_ACTUAL_API_KEY_HERE',
    USE_MOCK_DATA: false // Set to false for real data
};
```

### Step 3: Pricing (Google Places API)

- **Nearby Search**: $17 per 1,000 requests
- **Geocoding**: $5 per 1,000 requests
- **Free Tier**: $200 credit monthly (≈11,000 searches)

## 💰 Cost-Effective Alternatives

### Option 1: Bing Maps API
- **Cost**: $4 per 1,000 requests (cheaper)
- **Setup**: Similar to Google Places

### Option 2: Free Alternatives
- **OpenStreetMap Nominatim**: Free geocoding
- **Foursquare Places**: 100,000 free requests/month
- **HERE Places**: 1,000 free requests/month

### Option 3: Web Scraping (Advanced)
- Scrape Google Maps results
- Use Puppeteer/Selenium
- Higher complexity, legal considerations

## 🎯 Business Model

### Revenue Potential
- **Website Creation**: $500-2000 per project
- **Redesign Projects**: $300-1500 per project
- **Monthly Maintenance**: $50-200 per client

### Lead Conversion Strategy
1. **Hot Leads** (No Website): 15-25% conversion rate
2. **Warm Leads** (Poor Website): 8-15% conversion rate
3. **Follow-up**: Email + Phone call within 24 hours

## 📊 Features

- ✅ Real-time business discovery
- ✅ Automatic website detection
- ✅ Lead scoring (Hot/Warm/Cold)
- ✅ CSV export for CRM
- ✅ Contact information extraction
- ✅ Mobile-responsive design

## 🔒 Legal & Ethical Use

- Respect robots.txt files
- Don't spam businesses
- Follow GDPR/privacy laws
- Use data responsibly
- Provide genuine value

## 🛠️ Technical Stack

- **Frontend**: HTML5, CSS3, JavaScript
- **APIs**: Google Places, Geocoding
- **Storage**: LocalStorage (client-side)
- **Export**: CSV generation
- **Hosting**: Any web server (GitHub Pages, Netlify)

## 📈 Scaling Tips

1. **Batch Processing**: Process multiple locations
2. **Data Caching**: Store results locally
3. **Lead Tracking**: Track outreach attempts
4. **CRM Integration**: Connect to HubSpot/Salesforce
5. **Automation**: Auto-generate email templates

## 🚨 Current Limitations

- CORS restrictions for website checking
- Rate limits on free APIs
- Manual lead qualification needed
- No email finding (yet)

## 🔮 Future Enhancements

- [ ] Email finder integration
- [ ] Social media profile detection
- [ ] Competitor analysis
- [ ] Lead scoring ML model
- [ ] CRM integrations
- [ ] Automated outreach templates