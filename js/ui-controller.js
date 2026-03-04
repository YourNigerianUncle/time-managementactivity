// UI Rendering and Interaction

class UIController {
  constructor(gameEngine) {
    this.gameEngine = gameEngine;
    this.state = gameEngine.state;
    this.currentScore = null;
    this.initializeElements();
    this.setupEventListeners();
  }

  initializeElements() {
    // Buttons
    this.playButton = document.getElementById('play-button');
    this.pauseButton = document.getElementById('pause-button');
    this.endGameButton = document.getElementById('end-game-button');
    this.continueButton = document.getElementById('continue-button');
    this.playAgainButton = document.getElementById('play-again-button');

    // Game area and phases
    this.gameArea = document.getElementById('game-area');
    this.resultArea = document.getElementById('result-area');
    this.resultPhase = document.getElementById('result-phase');

    // Status bar elements
    this.dayDisplay = document.getElementById('day-display');
    this.roundDisplay = document.getElementById('round-display');
    this.energyDisplay = document.getElementById('energy-display');

    // Background and messages
    this.backgroundImage = document.getElementById('background-image');
    this.specialMessage = document.getElementById('special-message');

    // Task summary displays
    this.teachingDisplay = document.getElementById('teaching-display');
    this.adminDisplay = document.getElementById('admin-display');
    this.collaborativeDisplay = document.getElementById('collaborative-display');

    // Result phase elements
    this.resultMessage = document.getElementById('result-message');
    this.resultDetails = document.getElementById('result-details');

    // End game screen elements
    this.endGameScreen = document.getElementById('end-game-screen');
    this.endGameSummary = document.getElementById('end-game-summary');
    this.playerNameInput = document.getElementById('player-name-input');
    this.submitScoreButton = document.getElementById('submit-score-button');
    this.leaderboardLoading = document.getElementById('leaderboard-loading');
    this.leaderboardDisplay = document.getElementById('leaderboard-display');
    this.playAgainButton = document.getElementById('play-again-button');
    this.actionButtons = document.getElementById('action-buttons');

  }

  setupEventListeners() {
    // Action button clicks
    this.actionButtons.addEventListener('click', (e) => {
      if (e.target.classList.contains('action-button') && !e.target.classList.contains('disabled')) {
        const action = e.target.dataset.action;
        this.handleActionClick(action);
      }
    });
    
    // Continue button
    if (this.continueButton) {
      this.continueButton.addEventListener('click', () => {
        this.handleContinue();
      });
    }
    
    // Play again button
    if (this.playAgainButton) {
      this.playAgainButton.addEventListener('click', () => {
        this.resetGame();
      });
    }
    
    // Leaderboard event listeners
    this.submitScoreButtonHandler = this.handleScoreSubmit.bind(this);
    this.submitScoreButton.addEventListener('click', this.submitScoreButtonHandler);
    
    this.playerNameInput.addEventListener('keypress', (event) => {
      if (event.key === 'Enter') {
        this.handleScoreSubmit();
      }
    });
  }

  /**
   * Render the current game state
   */
  render() {
    if (this.state.phase === 'end') {
      this.renderEndGame();
    } else if (this.state.phase === 'result') {
      this.renderResultPhase();
    } else {
      this.renderSelectionPhase();
    }
  }

  /**
   * Render selection phase
   */
  renderSelectionPhase() {
    // Hide result phase, show game area
    this.resultPhase.style.display = 'none';
    this.gameArea.style.display = 'flex';
    this.endGameScreen.style.display = 'none';
    
    // Update status bar
    this.updateStatusBar();
    
    // Update background image
    this.updateBackgroundImage();
    
    // Update task summary
    this.updateTaskSummary();
    
    // Update action buttons
    this.updateActionButtons();
    
    // Show/hide special message
    if (this.state.specialMessage) {
      this.specialMessage.textContent = this.state.specialMessage;
      this.specialMessage.style.display = 'block';
    } else {
      this.specialMessage.style.display = 'none';
    }
  }

  /**
   * Render result phase
   */
  renderResultPhase() {
    // Hide game area, show result phase
    this.gameArea.style.display = 'none';
    this.resultPhase.style.display = 'block';
    this.endGameScreen.style.display = 'none';
    
    // Update status bar
    this.updateStatusBar();
    
    // Update result message
    this.updateResultMessage();
    
    // Update result details
    this.updateResultDetails();
  }

  /**
   * Render end game screen
   */
  renderEndGame() {
    // Show the end game screen
    this.endGameScreen.style.display = 'flex';
    
    // Hide other screens
    this.gameArea.style.display = 'none';
    this.resultPhase.style.display = 'none';
    
    // Update summary with game statistics
    this.updateEndGameSummary();
    
    // Initialize leaderboard UI
    this.leaderboardLoading.style.display = 'block';
    this.leaderboardDisplay.innerHTML = '';
    
    // Fetch and display leaderboard
    LeaderboardService.fetchLeaderboard()
      .then((leaderboardData) => {
        this.displayLeaderboard(leaderboardData);
      })
      .catch((error) => {
        console.error('Error fetching leaderboard:', error, 'code:', error.code, 'message:', error.message);
        this.leaderboardLoading.textContent = 'Failed to load leaderboard';
      });
    
    // Reset score submission form
    this.playerNameInput.value = '';
    this.playerNameInput.disabled = false;
    this.submitScoreButton.disabled = false;
    this.submitScoreButton.textContent = 'Submit Score';
    this.playerNameInput.focus();
  }

  /**
   * Show celebration animation on end game screen
   */
  showCelebrationAnimation() {
    const celebrationPath = `${GAME_CONFIG.theme.basePath}celebrations/completion.gif`;
    const celebrationImg = document.createElement('img');
    celebrationImg.src = celebrationPath;
    celebrationImg.alt = 'Celebration';
    celebrationImg.style.cssText = 'max-width: 100%; height: auto; margin: 20px 0;';
    celebrationImg.onerror = () => {
      // If image doesn't exist, just don't show the animation
      celebrationImg.style.display = 'none';
    };
    
    // Insert celebration before the title
    const title = document.getElementById('end-game-title');
    if (title && (!title.previousElementSibling || 
        !title.previousElementSibling.classList.contains('celebration-animation'))) {
      const existingCelebration = document.querySelector('.celebration-animation');
      if (existingCelebration) {
        existingCelebration.remove();
      }
      celebrationImg.className = 'celebration-animation';
      title.parentNode.insertBefore(celebrationImg, title);
    }
  }

  /**
   * Update status bar
   */
  updateStatusBar() {
    this.dayDisplay.textContent = `Day ${this.state.currentDay}`;
    this.roundDisplay.textContent = `Round ${this.state.currentRound}`;
    this.energyDisplay.textContent = `Energy: ${this.state.energy}`;
  }

  /**
   * Update background image based on energy
   */
  updateBackgroundImage() {
    const imagePath = getBackgroundImage(this.state.energy);
    this.backgroundImage.style.backgroundImage = `url('${imagePath}')`;
  }

  /**
   * Update task summary
   */
  updateTaskSummary() {
    this.teachingDisplay.textContent = `Teaching: ${this.state.teachingCompleted}/${GAME_CONFIG.initialTasks.teachingModules}`;
    this.adminDisplay.textContent = `Admin: ${this.state.adminRemaining}`;
    this.collaborativeDisplay.textContent = `Collaborative: ${this.state.collaborativeCompleted}/${GAME_CONFIG.initialTasks.collaborativeUnits}`;
  }

  /**
   * Update action buttons
   */
  updateActionButtons() {
    // Clear existing buttons
    this.actionButtons.innerHTML = '';
    
    // Create buttons for available actions
    const actions = this.state.availableActions;
    const buttonConfigs = {
      teach: { icon: 'teach.png', label: 'Teach', color: '#4A90E2' },
      admin: { icon: 'admin.png', label: 'Admin', color: '#F5A623' },
      collaborate: { icon: 'collaborate.png', label: 'Collab', color: '#7ED321' },
      break: { icon: 'break.png', label: 'Break', color: '#9013FE' },
      attend_meeting: { icon: 'meeting.png', label: 'Meeting', color: '#D0021B' },
      skip_meeting: { icon: 'meeting.png', label: 'Skip', color: '#999999' }
    };
    
    actions.forEach(action => {
      const config = buttonConfigs[action] || { icon: '', label: formatActionName(action), color: '#666666' };
      const button = this.createActionButton(action, config);
      this.actionButtons.appendChild(button);
    });
  }

  /**
   * Create an action button element
   */
  createActionButton(action, config) {
    const button = document.createElement('button');
    button.className = 'action-button';
    button.dataset.action = action;
    button.setAttribute('aria-label', config.label);
    
    // Check if action should be disabled
    const isDisabled = this.isActionDisabled(action);
    if (isDisabled) {
      button.classList.add('disabled');
      button.setAttribute('disabled', 'true');
    }
    
    // Create icon
    const icon = document.createElement('img');
    const iconPath = `${GAME_CONFIG.theme.basePath}buttons/${config.icon}`;
    icon.src = iconPath;
    icon.alt = config.label;
    icon.className = 'button-icon';
    icon.style.pointerEvents = 'none';
    icon.onerror = () => {
      // Fallback if image doesn't exist
      icon.style.display = 'none';
      button.textContent = config.label;
    };
    
    // Create label
    const label = document.createElement('span');
    label.className = 'button-label';
    label.textContent = config.label;
    label.style.pointerEvents = 'none';

    button.appendChild(icon);
    button.appendChild(label);
    
    return button;
  }

  /**
   * Check if an action should be disabled
   */
  isActionDisabled(action) {
    // Energy check
    if (action !== 'break' && this.state.energy <= 0) {
      return true;
    }
    
    // Task availability checks
    if (action === 'teach' && this.state.teachingRemaining <= 0) {
      return true;
    }
    if (action === 'admin' && this.state.adminRemaining <= 0) {
      return true;
    }
    if (action === 'collaborate' && this.state.collaborativeRemaining <= 0) {
      return true;
    }
    
    return false;
  }

  /**
   * Handle action button click
   */
  handleActionClick(action) {
    if (this.state.phase !== 'selection') return;
    if (this.isActionDisabled(action)) return;
    
    // Execute action
    this.gameEngine.executeAction(action);
    
    // Render result phase
    this.render();
  }

  /**
   * Update result message
   */
  updateResultMessage() {
    let message = '';
    
    if (this.state.actionSuccess) {
      message = this.state.resultMessage || 'Action completed successfully.';
    } else {
      message = this.state.disruptionMessage || 'Action was disrupted!';
    }
    
    this.resultMessage.textContent = message;
  }

  /**
   * Update result details
   */
  updateResultDetails() {
    const details = [];
    
    // Action result
    if (this.state.selectedAction) {
      const actionName = formatActionName(this.state.selectedAction);
      details.push(`Action: ${actionName}`);
    }
    
    // Energy update
    details.push(`Energy: ${this.state.energy}`);
    
    // Task updates
    if (this.state.teachingCompleted > 0) {
      details.push(`Teaching: ${this.state.teachingCompleted}/${GAME_CONFIG.initialTasks.teachingModules}`);
    }
    if (this.state.adminCompleted > 0) {
      details.push(`Admin Remaining: ${this.state.adminRemaining}`);
    }
    if (this.state.collaborativeCompleted > 0) {
      details.push(`Collaborative: ${this.state.collaborativeCompleted}/${GAME_CONFIG.initialTasks.collaborativeUnits}`);
    }
    
    // Penalties
    if (this.state.penalties.total > 0) {
      details.push(`⚠️ Penalty Points: ${this.state.penalties.total}`);
    }
    
    // End of day warning
    if (this.state.isEndOfDay) {
      details.push('📅 End of Day');
    }
    
    this.resultDetails.innerHTML = details.map(d => `<div>${d}</div>`).join('');
  }

  /**
   * Handle continue button click
   */
  handleContinue() {
    if (this.state.phase === 'end') {
      this.renderEndGame();
    } else {
      this.gameEngine.advanceRound();
      this.render();
    }
  }

  /**
   * Update end game summary
   */
  updateEndGameSummary(roundNumber, score, tasksCompleted) {
    const totalTasks = this.state.teachingCompleted + this.state.collaborativeCompleted;
    const totalPenalties = this.state.penalties.total;
    score = this.calculateScore(totalTasks, totalPenalties, this.state.energy);
    this.currentScore = score;
    const teachingProgress = Math.round((this.state.teachingCompleted / GAME_CONFIG.initialTasks.teachingModules) * 100);
    const collaborativeProgress = Math.round((this.state.collaborativeCompleted / GAME_CONFIG.initialTasks.collaborativeUnits) * 100);
    const energyBonus = Math.round((this.state.energy / GAME_CONFIG.energy.dailyStart) * 100);

    this.endGameSummary.innerHTML = `
      <div class="summary-item">📚 Teaching Completed: ${teachingProgress}%</div>
      <div class="summary-item">🤝 Collaborative Completed: ${collaborativeProgress}%</div>
      <div class="summary-item">⚠️ Penalties: ${this.state.penalties.total}</div>
      <div class="summary-item">⚡ Energy Bonus: ${energyBonus}</div>
      <div class="summary-item">🏆 Final Score: ${score}</div>
    `;
  }

  /**
   * Display leaderboard rankings
   * @param {Array} leaderboardData - Array of leaderboard entries
   */
  displayLeaderboard(leaderboardData) {
    this.leaderboardLoading.style.display = 'none';
    this.leaderboardDisplay.innerHTML = '';
    
    const medals = ['🥇', '🥈', '🥉'];
    let playerFound = false;
    
    leaderboardData.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = 'leaderboard-row';
      const rank = index + 1;
      
      if (rank <= 3) {
        row.classList.add('top-' + rank);
      }
      
      const rankDisplay = rank <= 3
        ? medals[rank - 1] + ' #' + rank
        : '#' + rank;
      
      row.innerHTML = `
        <div class="leaderboard-rank">${rankDisplay}</div>
        <div class="leaderboard-name">${entry.playerName}</div>
        <div class="leaderboard-score">${entry.score}</div>
      `;
      
      if (this.submittedPlayerName && entry.playerName === this.submittedPlayerName) {
        row.classList.add('player-row');
        playerFound = true;
      }
      
      this.leaderboardDisplay.appendChild(row);
    });

    if (!playerFound && this.submittedPlayerName) {
      const notice = document.createElement('div');
      notice.className = 'not-in-top10';
      notice.textContent = '⚠️ You are not in the top 10';
      this.leaderboardDisplay.appendChild(notice);
    }
  }

  /**
   * Handle score submission
   */
  handleScoreSubmit(event) {
    if (event && event.preventDefault) event.preventDefault();
    const playerName = document.getElementById('player-name-input').value.trim();

    if (!playerName) {
      alert('Please enter your name');
      return;
    }

    if (this.currentScore === null) {
      alert('Score not available');
      return;
    }

    this.submitScoreButton.disabled = true;
    const originalText = this.submitScoreButton.textContent;
    this.submitScoreButton.textContent = 'Submitting...';

    LeaderboardService.submitScore(playerName, this.currentScore)
      .then((result) => {
        if (result.success) {
          const validTop10Rank = Number.isInteger(result.rank) && result.rank >= 1 && result.rank <= 10;
          if (result.inTop10 && validTop10Rank) {
            alert('Success! You ranked #' + result.rank);
          } else {
            alert('Score did not enter the top 10 yet.');
          }
          this.submittedPlayerName = playerName;
          this.playerNameInput.disabled = true;
          this.submitScoreButton.disabled = true;
          this.submitScoreButton.textContent = 'Score Submitted!';
          
          // Fetch and display updated leaderboard
          this.leaderboardLoading.style.display = 'block';
          return LeaderboardService.fetchLeaderboard();
        } else {
          alert(result.message);
          this.submitScoreButton.disabled = false;
          this.submitScoreButton.textContent = originalText;
          return null;
        }
      })
      .then((updatedLeaderboard) => {
        // Always clear the loading state
        this.leaderboardLoading.style.display = 'none';
        
        // Handle empty or failed leaderboard refresh
        if (!updatedLeaderboard || updatedLeaderboard.length === 0) {
          this.leaderboardDisplay.innerHTML = '<p style="text-align: center; color: #999;">Unable to refresh leaderboard. Your score was submitted!</p>';
          return;
        }
        
        // Display the updated leaderboard
        this.displayLeaderboard(updatedLeaderboard);
      })
      .catch((error) => {
        console.error('Error submitting score:', error);
        
        // Always clear the loading state on error
        this.leaderboardLoading.style.display = 'none';
        this.leaderboardDisplay.innerHTML = '<p style="text-align: center; color: #d32f2f;">Error loading leaderboard</p>';
        
        alert('Error submitting score. Please try again.');
        this.submitScoreButton.disabled = false;
        this.submitScoreButton.textContent = originalText;
        this.playerNameInput.disabled = false;
      });
  }

  /**
   * Reset the game
   */
  resetGame() {
    this.submittedPlayerName = null;
    this.state.reset();
    this.state.clearSave();
    this.gameEngine.startSelectionPhase();
    this.render();
  }

  /**
   * Calculate score based on game performance
   */
  calculateScore(totalTasks, totalPenalties, energy) {
    const teachingScore = totalTasks * 6;

    const collaborativeScore = totalTasks * 2;

    const energyBonus = (energy / GAME_CONFIG.energy.dailyStart) * 100;

    const penaltyDeduction = totalPenalties * 50;

    return Math.max(0, Math.round(teachingScore + collaborativeScore + energyBonus - penaltyDeduction));
  }
}

