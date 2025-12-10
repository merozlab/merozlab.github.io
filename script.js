// Vote tracking
let votes = {
    1: 0,
    2: 0,
    3: 0,
    4: 0
};

let voters = [];
let pendingVoteVideoId = null;
let hasVoted = false;
const STORAGE_KEY = 'videoContestVotes';
const VOTERS_KEY = 'videoContestVoters';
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
    
    const storedVoters = localStorage.getItem(VOTERS_KEY);
    if (storedVoters) {
        voters = JSON.parse(storedVoters);
    }
}

// Save votes to localStorage
function saveVotes() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(votes));
    localStorage.setItem(VOTERS_KEY, JSON.stringify(voters));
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
    
    // Modal event listeners
    document.getElementById('submitVote').addEventListener('click', submitVoteWithName);
    document.getElementById('cancelVote').addEventListener('click', closeModal);
    document.getElementById('voterName').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            submitVoteWithName();
        }
    });
}

// Handle vote button click
function handleVote(event) {
    if (hasVoted) {
        showAlert('You have already voted!', 'error');
        return;
    }

    const videoId = event.target.getAttribute('data-video');
    pendingVoteVideoId = videoId;
    
    // Show name modal
    showModal();
}

// Show modal
function showModal() {
    const modal = document.getElementById('nameModal');
    const nameInput = document.getElementById('voterName');
    modal.style.display = 'flex';
    nameInput.value = '';
    nameInput.focus();
}

// Close modal
function closeModal() {
    const modal = document.getElementById('nameModal');
    modal.style.display = 'none';
    pendingVoteVideoId = null;
}

// Submit vote with name
function submitVoteWithName() {
    const nameInput = document.getElementById('voterName');
    const voterName = nameInput.value.trim();
    
    if (!voterName) {
        showAlert('Please enter your name!', 'error');
        return;
    }
    
    if (!pendingVoteVideoId) {
        return;
    }
    
    // Add voter info
    const voterInfo = {
        name: voterName,
        videoId: pendingVoteVideoId,
        timestamp: new Date().toISOString()
    };
    voters.push(voterInfo);
    
    // Increment vote count
    votes[pendingVoteVideoId]++;
    
    // Save votes
    saveVotes();
    
    // Mark user as voted
    markUserAsVoted();
    
    // Update display
    updateDisplay();
    
    // Disable all buttons
    disableAllVoteButtons();
    
    // Add animation to voted card
    const button = document.querySelector(`[data-video="${pendingVoteVideoId}"]`);
    const card = button.closest('.video-card');
    card.classList.add('voted');
    
    // Close modal
    closeModal();
    
    // Show success message
    showAlert(`Thank you ${voterName} for voting for Entry #${pendingVoteVideoId}! 🎉`, 'success');
    
    // Generate text files
    generateTextFiles();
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

// Generate text files for tracking
function generateTextFiles() {
    generateResultsFile();
    generateVotersFile();
}

// Generate results.txt
function generateResultsFile() {
    let content = 'VIDEO CONTEST POLL RESULTS\n';
    content += '=========================\n\n';
    
    const totalVotes = Object.values(votes).reduce((sum, count) => sum + count, 0);
    
    for (let videoId in votes) {
        const count = votes[videoId];
        const percentage = totalVotes > 0 ? ((count / totalVotes) * 100).toFixed(1) : 0;
        content += `Entry #${videoId}: ${count} votes (${percentage}%)\n`;
    }
    
    content += `\nTotal Votes: ${totalVotes}\n`;
    content += `\nLast Updated: ${new Date().toLocaleString()}\n`;
    
    downloadTextFile('results.txt', content);
}

// Generate voters.txt
function generateVotersFile() {
    let content = 'LIST OF VOTERS\n';
    content += '==============\n\n';
    
    voters.forEach((voter, index) => {
        const date = new Date(voter.timestamp).toLocaleString();
        content += `${index + 1}. ${voter.name} - Voted for Entry #${voter.videoId} (${date})\n`;
    });
    
    content += `\nTotal Voters: ${voters.length}\n`;
    
    downloadTextFile('voters.txt', content);
}

// Download text file
function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Reset poll (for testing purposes - can be removed in production)
function resetPoll() {
    if (confirm('Are you sure you want to reset all votes? This action cannot be undone.')) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(VOTERS_KEY);
        localStorage.removeItem(USER_VOTE_KEY);
        location.reload();
    }
}

// Export results (admin function)
function exportResults() {
    generateTextFiles();
    showAlert('Results exported successfully!', 'success');
}

// Make functions available globally for admin purposes
window.resetPoll = resetPoll;
window.exportResults = exportResults;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
