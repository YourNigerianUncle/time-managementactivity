const LeaderboardService = {

  _cache: null,
  _cacheTimestamp: null,
  _cacheDuration: 30000,

  /**
    Only once during initial setup 
   * @returns {Promise<void>}
   */
  initializeLeaderboard: function() {
    console.log('LeaderboardService: Initializing leaderboard...');
    
    const promises = [];

    // Create 10 empty rank documents
    for (let i = 1; i <= 10; i++) {
      const docId = 'rank' + i;
      const promise = db.collection('leaderboard').doc(docId).set({
        playerName: '---',
        score: 0,
        timestamp: Date.now()
      });
      promises.push(promise);
    }
    
    return Promise.all(promises)
      .then(() => {
        console.log('LeaderboardService: Leaderboard initialized successfully');
      })
      .catch((error) => {
        console.error('LeaderboardService: Error initializing leaderboard', error);
        throw error;
      });
  },

  fetchLeaderboard: function() {
    return this._fetchCurrentLeaderboard();
  },

  submitScore: async function(playerName, score) {
    try {
      const validPlayerName = this._validatePlayerName(playerName);
      const validScore = this._validateScore(score);
      const leaderboard = await this.fetchLeaderboard();

      const newEntry = {
        playerName: validPlayerName,
        score: validScore,
        timestamp: Date.now()
      };

      leaderboard.push(newEntry);
      leaderboard.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if ((a.playerName === '---') !== (b.playerName === '---')) {
          return (a.playerName === '---') ? 1 : -1;
        }
        return a.timestamp - b.timestamp;
      });
      leaderboard.splice(10);

      const playerIndex = leaderboard.indexOf(newEntry);
      const playerRank = playerIndex >= 0 ? playerIndex + 1 : null;
      const inTop10 = playerRank !== null;
      if (inTop10) {
        await this._saveLeaderboard(leaderboard);
      }

      return { success: true, rank: playerRank, inTop10: inTop10 };
    } catch (error) {
      console.error('Error submitting score:', error);
      throw error;
    }
  },
  _validatePlayerName: function(name) {
    const trimmedName = (name || '').trim();
    
    if (trimmedName.length === 0) {
      throw new Error('Player name cannot be empty');
    }
    
    if (trimmedName.length > 20) {
      throw new Error('Player name must be 20 characters or less');
    }
    
    return trimmedName;
  },
  _validateScore: function(score) {
    if (typeof score !== 'number' || isNaN(score)) {
      throw new Error('Score must be a valid number');
    }
    
    if (score < 0) {
      throw new Error('Score must be a positive number');
    }
    
    return Math.floor(score);
  },
  _fetchCurrentLeaderboard: async function(isRetry = false) {
    // Check cache first
    if (this._isCacheValid()) {
      return this._cache;
    }

    // Batch read approach
    const docRefs = [];
    for (let i = 1; i <= 10; i++) {
      docRefs.push(db.collection('leaderboard').doc('rank' + i));
    }

    try {
      const snapshots = await Promise.all(docRefs.map(ref => ref.get()));
      const leaderboard = [];

      // Build 10-slot array in rank order with rank metadata
      for (let i = 0; i < 10; i++) {
        const snapshot = snapshots[i];
        if (snapshot.exists) {
          const data = snapshot.data();
          leaderboard.push({
            ...data,
            rank: i + 1
          });
        } else {
          leaderboard.push({
            rank: i + 1,
            playerName: '---',
            score: 0,
            timestamp: 0
          });
        }
      }

      const missingCount = snapshots.filter((snapshot) => !snapshot.exists).length;
      if (missingCount === 10 && !isRetry) {
        console.warn('LeaderboardService: Collection not initialised — running initializeLeaderboard() automatically');
        await this.initializeLeaderboard();
        return await this._fetchCurrentLeaderboard(true);
      }

      // Update cache
      this._updateCache(leaderboard);

      return leaderboard;
    } catch (error) {
      console.error('LeaderboardService._fetchCurrentLeaderboard failed', error.code, error.message, error);
      throw error;
    }
  },

  _saveLeaderboard: async function(leaderboard) {
    try {
      const batch = db.batch();

      for (let i = 0; i < leaderboard.length && i < 10; i++) {
        const docRef = db.collection('leaderboard').doc('rank' + (i + 1));
        const entry = leaderboard[i];
        batch.set(docRef, {
          playerName: entry.playerName || '---',
          score: typeof entry.score === 'number' ? entry.score : 0,
          timestamp: typeof entry.timestamp === 'number' ? entry.timestamp : 0
        });
      }

      await batch.commit();

      // Invalidate cache
      this._cacheTimestamp = null;

      console.log('Leaderboard saved successfully via batch write');
    } catch (error) {
      console.error('Error saving leaderboard:', error);
      throw error;
    }
  },

  _isCacheValid() {
    if (this._cacheTimestamp === null) {
      return false;
    }
    const timeDiff = Date.now() - this._cacheTimestamp;
    return timeDiff < this._cacheDuration;
  },

  _updateCache(data) {
    this._cache = data;
    this._cacheTimestamp = Date.now();
  },

  clearCache() {
    this._cache = null;
    this._cacheTimestamp = null;
  }

};
