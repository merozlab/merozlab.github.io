// Vote tracking
let votes = {
    1: 0,
    2: 0,
    3: 0,
    4: 0
};

let hasVoted = false;
const STORAGE_KEY = 'videoContestVotes';
const USER_VOTE_KEY = 'userHasVoted';

// Initialize the poll
function init() {
    loadVotes();
    checkUserVoted();
    updateDisplay();
    attachEventListeners();
}

// Load votes from localStorage
function loadVotes() {
    const storedVotes = localStorage.getItem(STORAGE_KEY);
    if (storedVotes) {
        votes = JSON.parse(storedVotes);
    }
}

// Save votes to localStorage
function saveVotes() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(votes));
}

// Check if user has already voted
function checkUserVoted() {
    hasVoted = localStorage.getItem(USER_VOTE_KEY) === 'true';
    if (hasVoted) {
        disableAllVoteButtons();
    }
}

// Mark user as voted
function markUserAsVoted() {
    localStorage.setItem(USER_VOTE_KEY, 'true');
    hasVoted = true;
}

// Attach event listeners to vote buttons
function attachEventListeners() {
    const voteButtons = document.querySelectorAll('.vote-btn');
    voteButtons.forEach(button => {
        button.addEventListener('click', handleVote);
    });
}

// Handle vote button click
function handleVote(event) {
    if (hasVoted) {
        showAlert('You have already voted!', 'error');
        return;
    }

    const videoId = event.target.getAttribute('data-video');
    
    // Increment vote count
    votes[videoId]++;
    
    // Save votes
    saveVotes();
    
    // Mark user as voted
    markUserAsVoted();
    
    // Update display
    updateDisplay();
    
    // Disable all buttons
    disableAllVoteButtons();
    
    // Add animation to voted card
    const card = event.target.closest('.video-card');
    card.classList.add('voted');
    
    // Show success message
    showAlert(`Thank you for voting for Entry #${videoId}! 🎉`, 'success');
}

// Update vote counts and progress bars
function updateDisplay() {
    const totalVotes = Object.values(votes).reduce((sum, count) => sum + count, 0);
    
    // Update total votes
    document.getElementById('total-votes').textContent = totalVotes;
    
    // Update each video card
    for (let videoId in votes) {
        const count = votes[videoId];
        const percentage = totalVotes > 0 ? (count / totalVotes) * 100 : 0;
        
        // Update vote count
        const countElement = document.querySelector(`[data-video="${videoId}"]`)
            .closest('.video-card')
            .querySelector('.count');
        countElement.textContent = count;
        
        // Update progress bar
        const progressBar = document.querySelector(`[data-progress="${videoId}"]`);
        progressBar.style.width = `${percentage}%`;
    }
}

// Disable all vote buttons
function disableAllVoteButtons() {
    const voteButtons = document.querySelectorAll('.vote-btn');
    voteButtons.forEach(button => {
        button.disabled = true;
        button.textContent = 'Voted';
    });
}

// Show alert message
function showAlert(message, type) {
    const alertElement = document.getElementById('alert');
    alertElement.textContent = message;
    alertElement.className = `alert ${type}`;
    alertElement.style.display = 'block';
    
    // Hide alert after 4 seconds
    setTimeout(() => {
        alertElement.style.display = 'none';
    }, 4000);
}

// Reset poll (for testing purposes - can be removed in production)
function resetPoll() {
    if (confirm('Are you sure you want to reset all votes? This action cannot be undone.')) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(USER_VOTE_KEY);
        location.reload();
    }
}

// Make resetPoll available globally for admin purposes
window.resetPoll = resetPoll;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
