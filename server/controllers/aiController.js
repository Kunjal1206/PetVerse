const petService = require('../services/petService');
const aiAssistantService = require('../services/aiAssistantService');
require('dotenv').config();

// AI Pet Match - Weighted Scoring Algorithm
async function matchPets(req, res, next) {
  try {
    const preferences = req.body;
    
    // Validate request
    if (!preferences || Object.keys(preferences).length === 0) {
      return res.status(400).json({ message: 'Quiz preferences are required.' });
    }

    const allPets = await petService.getPets({ status: 'available' });
    const scoredPets = [];

    for (const pet of allPets) {
      let score = 80; // Starting baseline score
      const reasons = [];

      // 1. Preferred Pet Type (dog/cat/either)
      if (preferences.petType && preferences.petType !== 'either') {
        if (pet.species.toLowerCase() !== preferences.petType.toLowerCase()) {
          score -= 40;
        } else {
          score += 5;
          reasons.push(`✓ Perfect species match (${pet.species})`);
        }
      }

      // 2. Home Type & Size/Species (apartment/house)
      if (preferences.homeType === 'apartment') {
        if (pet.size === 'Large') {
          score -= 20;
        } else if (pet.size === 'Small' || pet.species === 'cat') {
          score += 8;
          reasons.push('✓ Great size for apartment living');
        }
      } else if (preferences.homeType === 'house') {
        if (pet.size === 'Large' || pet.temperament.includes('Active')) {
          score += 10;
          reasons.push('✓ House has ideal space for active needs');
        }
      }

      // 3. Activity Level
      const petIsActive = pet.temperament.toLowerCase().includes('active') || pet.temperament.toLowerCase().includes('playful');
      const petIsCalm = pet.temperament.toLowerCase().includes('calm') || pet.temperament.toLowerCase().includes('quiet') || pet.temperament.toLowerCase().includes('gentle');

      if (preferences.activityLevel === 'high') {
        if (petIsActive) {
          score += 12;
          reasons.push('✓ Matches your highly active lifestyle');
        } else if (petIsCalm) {
          score -= 5;
        }
      } else if (preferences.activityLevel === 'low') {
        if (petIsActive) {
          score -= 15;
        } else if (petIsCalm) {
          score += 12;
          reasons.push('✓ Matches your calm and relaxed lifestyle');
        }
      } else { // Moderate
        score += 5;
      }

      // 4. Away Hours & Age/Species
      const isYoungPuppyKitten = pet.age.includes('month') || parseInt(pet.age) < 1;
      if (preferences.awayHours === '6+') {
        if (isYoungPuppyKitten) {
          score -= 25;
        } else if (pet.species === 'cat') {
          score += 10;
          reasons.push('✓ Independent cat fits your away schedule');
        } else {
          score -= 10;
        }
      } else if (preferences.awayHours === '0-2' || preferences.awayHours === '2-6') {
        score += 5;
        reasons.push('✓ Fits your daily home availability');
      }

      // 5. Children
      const isKidFriendly = pet.temperament.toLowerCase().includes('friendly') || pet.temperament.toLowerCase().includes('gentle') || pet.temperament.toLowerCase().includes('social');
      if (preferences.hasChildren) {
        if (isKidFriendly) {
          score += 10;
          reasons.push('✓ Gentle and friendly with children');
        } else {
          score -= 10;
        }
      }

      // 6. Other Pets
      if (preferences.hasOtherPets) {
        if (pet.temperament.toLowerCase().includes('social') || pet.temperament.toLowerCase().includes('friendly')) {
          score += 8;
          reasons.push('✓ Social nature helps integrate with other pets');
        }
      }

      // 7. Preferred Size
      if (preferences.preferredSize && preferences.preferredSize !== 'any') {
        if (pet.size.toLowerCase() === preferences.preferredSize.toLowerCase()) {
          score += 8;
          reasons.push(`✓ Matches your preferred size (${pet.size})`);
        } else {
          score -= 10;
        }
      }

      // 8. Temperament matching
      if (preferences.preferredTemperament && preferences.preferredTemperament.length > 0) {
        let tempMatches = 0;
        preferences.preferredTemperament.forEach(temp => {
          if (pet.temperament.toLowerCase().includes(temp.toLowerCase())) {
            tempMatches++;
          }
        });
        if (tempMatches > 0) {
          score += tempMatches * 4;
          reasons.push(`✓ Fits your preference for a ${preferences.preferredTemperament.slice(0, 2).join('/')} pet`);
        }
      }

      // Ensure score is bounded between 40% and 98%
      score = Math.max(40, Math.min(98, score));

      // Make sure there are at least 2 default good reasons if score is decent
      if (score >= 70 && reasons.length < 2) {
        reasons.push('✓ Safe and manageable care requirements');
        reasons.push('✓ Friendly and adaptable personality');
      }

      scoredPets.push({
        ...pet,
        compatibilityScore: score,
        matchReasons: reasons.slice(0, 4) // Return top 4 reasons
      });
    }

    // Sort by compatibility score descending
    scoredPets.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

    res.json(scoredPets);
  } catch (error) {
    next(error);
  }
}

// AI Assistant Chatbot
async function chat(req, res, next) {
  try {
    const { message, history, context } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Message is required.' });
    }

    const reply = await aiAssistantService.generateAssistantReply({
      message: String(message).trim(),
      history: Array.isArray(history) ? history : [],
      context: context || {}
    });

    res.json(reply);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  matchPets,
  chat
};
