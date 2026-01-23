import './style.css';

let currentLang = 'en';

const translations = {
    en: {
        title: 'Unique Features'
    },
    pt: {
        title: 'Features Únicas'
    }
};

function renderFeature(feature, featuresList) {
    const li = document.createElement('li');
    li.className = 'text-base sm:text-lg text-gray-300 py-5 px-6 mb-3 bg-white/5 border border-white/5 rounded-lg transition-all duration-300 backdrop-blur-sm hover:bg-white/10 hover:border-blue-400/20 hover:translate-x-1 hover:shadow-lg last:mb-0';
    
    if (feature.link) {
        // Feature with link
        const textNode = document.createTextNode(feature.text + ' ');
        const link = document.createElement('a');
        link.href = feature.link.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = feature.link.text;
        link.className = 'text-blue-400 no-underline font-medium transition-all duration-200 relative after:content-[""] after:absolute after:-bottom-0.5 after:left-0 after:w-0 after:h-0.5 after:rounded-sm after:transition-all after:duration-300 after:bg-gradient-to-r after:from-blue-400 after:to-blue-300 hover:text-blue-300 hover:after:w-full';
        
        const suffixNode = feature.suffix 
            ? document.createTextNode(' ' + feature.suffix)
            : null;
        
        li.appendChild(textNode);
        li.appendChild(link);
        if (suffixNode) {
            li.appendChild(suffixNode);
        }
    } else {
        // Simple text feature
        li.textContent = feature.text;
    }
    
    featuresList.appendChild(li);
}

async function loadFeatures(lang = 'en') {
    try {
        const filename = lang === 'pt' ? '/features-pt.json' : '/features.json';
        const response = await fetch(filename);
        const data = await response.json();
        const featuresList = document.getElementById('features-list');
        
        // Clear existing features
        featuresList.innerHTML = '';
        
        // Render new features
        data.features.forEach(feature => {
            renderFeature(feature, featuresList);
        });
        
        // Update title
        const featuresTitle = document.getElementById('features-title');
        featuresTitle.textContent = translations[lang].title;
        
        // Update toggle buttons
        updateLanguageToggle(lang);
        
    } catch (error) {
        console.error('Error loading features:', error);
        const featuresList = document.getElementById('features-list');
        featuresList.innerHTML = '<li class="text-lg text-gray-300 py-5 px-6">Error loading features</li>';
    }
}

function updateLanguageToggle(lang) {
    const engButton = document.getElementById('lang-eng');
    const ptButton = document.getElementById('lang-pt');
    
    if (lang === 'en') {
        engButton.className = 'lang-option px-4 py-2 text-sm font-semibold transition-all duration-300 cursor-pointer bg-blue-600 text-white hover:bg-blue-700';
        ptButton.className = 'lang-option px-4 py-2 text-sm font-semibold transition-all duration-300 cursor-pointer text-gray-300 hover:text-white hover:bg-white/10';
    } else {
        engButton.className = 'lang-option px-4 py-2 text-sm font-semibold transition-all duration-300 cursor-pointer text-gray-300 hover:text-white hover:bg-white/10';
        ptButton.className = 'lang-option px-4 py-2 text-sm font-semibold transition-all duration-300 cursor-pointer bg-blue-600 text-white hover:bg-blue-700';
    }
}

// Set up language toggle
document.addEventListener('DOMContentLoaded', () => {
    const engButton = document.getElementById('lang-eng');
    const ptButton = document.getElementById('lang-pt');
    
    if (!engButton || !ptButton) {
        console.error('Language toggle buttons not found');
        return;
    }
    
    engButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (currentLang !== 'en') {
            currentLang = 'en';
            loadFeatures(currentLang);
        }
    });
    
    ptButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (currentLang !== 'pt') {
            currentLang = 'pt';
            loadFeatures(currentLang);
        }
    });
    
    // Load initial features and set initial toggle state
    loadFeatures(currentLang);
});
