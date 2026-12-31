import { CategoryLearningGuide } from '../types';

export const LEARNING_GUIDES: readonly CategoryLearningGuide[] = [
  {
    categoryId: 'indian_culture',
    introduction:
      'Indian culture represents one of the world’s oldest continuous civilizations, weaving together philosophical inquiry, pluralistic traditions, science, and hospitality across diverse regions.',
    historicalFacts: [
      'The Indus Valley Civilization (c. 3300–1300 BCE) pioneered planned urban grids, drainage systems, and standardized weights at Harappa and Mohenjo-daro.',
      'Ancient centers of learning such as Takshashila (c. 5th century BCE) and Nalanda Mahavihara (5th–12th century CE) attracted scholars from across Asia.',
      'Ayurveda and Yoga evolved as holistic systems uniting physical health, mindfulness, and ethical living.',
    ],
    examples: ['Atithi Devo Bhava', 'Vasudhaiva Kutumbakam', 'Nalanda University', 'Ayurveda & Yoga'],
    didYouKnow:
      'The concept of zero (shunya) as a placeholder and number was formalized by Indian mathematician Brahmagupta in 628 CE in the Brahmasphutasiddhanta.',
    relatedCategoryIds: ['tamil_culture', 'festivals', 'heritage'],
  },
  {
    categoryId: 'tamil_culture',
    introduction:
      'Tamil culture is rooted in a 2,500+ year unbroken literary, maritime, and architectural heritage centered in Tamil Nadu and the global Tamil diaspora.',
    historicalFacts: [
      'The Sangam Era (c. 300 BCE–300 CE) produced secular love (Agam) and heroism (Puram) poetry classified into five ecological landscapes (Tinai).',
      'Archaeological excavations at Keezhadi along the Vaigai River reveal an urban, literate Tamil society dating back to at least the 6th century BCE.',
      'Under the Medieval Cholas (9th–13th century CE), Tamil maritime influence extended across Sri Lanka and Southeast Asia.',
    ],
    examples: ['Thirukkural (1,330 couplets)', 'Silappatikaram', 'Keezhadi Excavations', 'Puhar Port'],
    didYouKnow:
      'Thirukkural by Thiruvalluvar is one of the most translated non-religious ethical texts in the world, quoted across cultures for its universal wisdom.',
    relatedCategoryIds: ['languages', 'monuments', 'indian_culture'],
  },
  {
    categoryId: 'world_culture',
    introduction:
      'World culture explores how human societies across continents express shared values—resilience, community, craftsmanship, and harmony with nature—through distinct local customs.',
    historicalFacts: [
      'The Silk Road (2nd century BCE–15th century CE) connected East Asia, India, Persia, and the Mediterranean, exchanging art, paper, spices, and ideas.',
      'In Japan, aesthetic philosophies like Wabi-sabi and Kintsugi emerged during the Muromachi period (14th–16th century) alongside tea culture.',
      'Ubuntu philosophy in Southern Africa shaped communal justice and reconciliation movements in the modern era.',
    ],
    examples: ['Japanese Kintsugi', 'African Ubuntu', 'Silk Road Exchanges', 'Nordic Friluftsliv'],
    didYouKnow:
      'Traditional Japanese tea masters practice "Ichi-go ichi-e" ("one time, one meeting"), treating every gathering as a unique, unrepeatable moment.',
    relatedCategoryIds: ['heritage', 'food', 'festivals'],
  },
  {
    categoryId: 'festivals',
    introduction:
      'Festivals mark seasonal cycles, harvests, astronomical equinoxes, and shared stories—turning communities into living stages of light, music, and gratitude.',
    historicalFacts: [
      'Thai Pongal in Tamil Nadu has been celebrated for over two millennia as a thanksgiving to the Sun (Surya), rain, and cattle after the winter harvest.',
      'Nowruz has marked the vernal equinox across Persia and Central Asia for more than 3,000 years and is recognized by UNESCO as Intangible Cultural Heritage.',
      'Día de los Muertos blends indigenous Mesoamerican remembrance traditions with later cultural elements.',
    ],
    examples: ['Pongal & Diwali', 'Nowruz (Spring Equinox)', 'Día de los Muertos', 'Songkran'],
    didYouKnow:
      'During Diwali, millions of clay oil lamps (diyas) are lit simultaneously, symbolizing the triumph of inner knowledge over ignorance.',
    relatedCategoryIds: ['indian_culture', 'tamil_culture', 'food'],
  },
  {
    categoryId: 'art_dance',
    introduction:
      'Traditional art and dance preserve mythological storytelling, geometric precision, and regional craft techniques passed down through generations of guilds and gurus.',
    historicalFacts: [
      'Bharatanatyam draws from the ancient Sanskrit treatise Natyashastra (c. 200 BCE–200 CE) and Tamil temple traditions, later codified in Thanjavur.',
      'Warli tribal painting of Maharashtra dates back to ancient mural traditions using rice paste on mud walls.',
      'Thanjavur (Tanjore) painting flourished under the Nayak and Maratha courts in the 16th–18th centuries.',
    ],
    examples: ['Bharatanatyam', 'Kathakali', 'Warli Folk Art', 'Thanjavur Gold-Foil Painting'],
    didYouKnow:
      'In classical Indian dance, hand gestures called Mudras form a complete visual vocabulary capable of expressing complex emotions and natural elements.',
    relatedCategoryIds: ['tamil_culture', 'heritage', 'monuments'],
  },
  {
    categoryId: 'heritage',
    introduction:
      'Cultural heritage spans both tangible wonders—ancient citadels, cave complexes, and manuscripts—and intangible living knowledge safeguarded for future generations.',
    historicalFacts: [
      'The Ellora Caves (6th–10th century CE) in Maharashtra feature 34 rock-cut monasteries and temples of Buddhist, Hindu, and Jain traditions.',
      'Timbuktu in Mali flourished between the 14th and 16th centuries as a scholarly hub housing hundreds of thousands of manuscripts.',
      'Machu Picchu was engineered by the Inca in the 15th century using dry-stone walls resilient to earthquakes.',
    ],
    examples: ['Ellora & Ajanta Caves', 'Machu Picchu', 'Timbuktu Manuscripts', 'Great Living Chola Temples'],
    didYouKnow:
      'The monolithic Kailasa Temple (Cave 16) at Ellora was carved top-down from a single basalt cliff, removing an estimated 200,000 tons of rock.',
    relatedCategoryIds: ['monuments', 'world_culture', 'art_dance'],
  },
  {
    categoryId: 'food',
    introduction:
      'Culinary traditions tell the story of geography, trade routes, seasonal agriculture, and communal hospitality—turning everyday ingredients into cultural identity.',
    historicalFacts: [
      'Black pepper, cardamom, and cinnamon from South India’s Malabar and Coromandel coasts drove ancient maritime trade with Rome and Arabia.',
      'Serving traditional South Indian feasts (Virundhu / Sadhya) on banana leaves dates back to Sangam-era hospitality customs.',
      'Ethiopian Injera is made from teff, a tiny nutrient-rich grain domesticated in the Horn of Africa thousands of years ago.',
    ],
    examples: ['Banana Leaf Virundhu', 'Chettinad Spices', 'Ethiopian Injera', 'Jollof Rice'],
    didYouKnow:
      'Chettinad cuisine from Karaikudi uses sun-dried spices like kalpasi (stone flower) and marathi mokku (kapok buds) that give it a distinct aroma.',
    relatedCategoryIds: ['festivals', 'tamil_culture', 'world_culture'],
  },
  {
    categoryId: 'monuments',
    introduction:
      'Historic monuments stand as stone and marble testaments to engineering mastery, astronomical alignment, and artistic devotion across empires.',
    historicalFacts: [
      'Rajaraja Chola I completed the Brihadeeswarar Temple in Thanjavur in 1010 CE using interlocking granite blocks without mortar.',
      'The Shore Temple at Mahabalipuram was built in the 8th century CE by Pallava ruler Narasimhavarman II overlooking the Bay of Bengal.',
      'Petra in Jordan was carved into rose-red sandstone cliffs by the Nabataeans as early as the 4th century BCE.',
    ],
    examples: ['Brihadeeswarar Temple', 'Mahabalipuram Shore Temple', 'Petra', 'Alhambra'],
    didYouKnow:
      'The Brihadeeswarar Temple’s vimana (tower) rises over 60 meters and is crowned by a massive 80-ton granite capstone.',
    relatedCategoryIds: ['heritage', 'tamil_culture', 'art_dance'],
  },
  {
    categoryId: 'languages',
    introduction:
      'Languages and scripts carry human memory—encoding grammar, poetry, trade contracts, and scientific thought across millennia.',
    historicalFacts: [
      'Tamil was declared India’s first Classical Language in 2004, backed by Tamil-Brahmi inscriptions dating to at least the 5th–3rd century BCE.',
      'Tolkappiyam is the earliest surviving Tamil grammar and poetics treatise.',
      'King Sejong the Great commissioned Hangul in 1443 CE so every Korean citizen could learn to read and write quickly.',
    ],
    examples: ['Classical Tamil', 'Tolkappiyam', 'Hangul (Korea)', 'Rosetta Stone Scripts'],
    didYouKnow:
      'The Rosetta Stone’s three-script decree (Hieroglyphs, Demotic, Ancient Greek) gave Jean-François Champollion the key to decipher Egyptian hieroglyphs in 1822.',
    relatedCategoryIds: ['tamil_culture', 'famous_personalities', 'world_culture'],
  },
  {
    categoryId: 'famous_personalities',
    introduction:
      'Poets, reformers, and scientists have shaped cultural consciousness—bridging ancient wisdom with modern discovery and universal human dignity.',
    historicalFacts: [
      'Rabindranath Tagore won the 1913 Nobel Prize in Literature for Gitanjali, becoming the first non-European Nobel laureate in literature.',
      'Mahakavi Subramania Bharati (1882–1921) revolutionized modern Tamil poetry with themes of liberty, social equality, and education.',
      'Sir C. V. Raman discovered the Raman Effect in 1928, earning the 1930 Nobel Prize in Physics.',
    ],
    examples: ['Thiruvalluvar', 'Rabindranath Tagore', 'Subramania Bharati', 'Sir C. V. Raman'],
    didYouKnow:
      'India celebrates National Science Day every February 28 to commemorate Sir C. V. Raman’s discovery of light scattering in 1928.',
    relatedCategoryIds: ['indian_culture', 'tamil_culture', 'languages'],
  },
];
