// Dashboard JavaScript
let currentUser = null;

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in
  const userData = localStorage.getItem('gymUserData');
  if (!userData) {
    // Redirect to login if no user data
    window.location.href = 'login.html';
    return;
  }

  currentUser = JSON.parse(userData);
  initializeDashboard();
});

// Initialize dashboard with user data
async function initializeDashboard() {
  try {
    // Hide loading screen
    setTimeout(() => {
      const loadingScreen = document.getElementById('loadingScreen');
      if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
          loadingScreen.style.display = 'none';
        }, 500);
      }
    }, 1000);

    // Load user dashboard data
    await loadUserProfile();
    await loadCoachInfo();
    await loadWorkoutPlan();
    await loadNutritionPlan();
    await loadRecentActivity();
    await loadUpcomingSessions();
    await loadDashboardStats();

  } catch (error) {
    console.error('Error initializing dashboard:', error);
    showNotification('Error loading dashboard data', 'error');
  }
}

// Load user profile information
async function loadUserProfile() {
  try {
    const response = await fetch(`http://localhost:5000/api/user/profile/${currentUser.MEMBER_ID || currentUser.member_id}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken') || 'demo-token'}`
      }
    });

    if (response.ok) {
      const profileData = await response.json();
      updateProfileDisplay(profileData);
    } else {
      // Use demo data if API fails
      updateProfileDisplay({
        full_name: currentUser.EMAIL?.split('@')[0] || 'Demo User',
        email: currentUser.EMAIL || 'demo@pulsefit.com',
        plan: 'Quarterly',
        join_date: '2024-01-15',
        member_id: currentUser.MEMBER_ID || 'PF001'
      });
    }
  } catch (error) {
    console.error('Error loading profile:', error);
    // Use demo data as fallback
    updateProfileDisplay({
      full_name: currentUser.EMAIL?.split('@')[0] || 'Demo User',
      email: currentUser.EMAIL || 'demo@pulsefit.com',
      plan: 'Quarterly',
      join_date: '2024-01-15',
      member_id: currentUser.MEMBER_ID || 'PF001'
    });
  }
}

// Update profile display
function updateProfileDisplay(profileData) {
  document.getElementById('memberName').textContent = profileData.full_name;
  document.getElementById('profileName').textContent = profileData.full_name;
  document.getElementById('profileEmail').textContent = profileData.email;
  document.getElementById('profilePlan').textContent = profileData.plan;
  document.getElementById('profileJoinDate').textContent = new Date(profileData.join_date).toLocaleDateString();
  document.getElementById('profileMemberId').textContent = profileData.member_id;
}

// Load coach information
async function loadCoachInfo() {
  try {
    const response = await fetch(`http://localhost:5000/api/user/coach/${currentUser.MEMBER_ID || currentUser.member_id}`);
    
    if (response.ok) {
      const coachData = await response.json();
      updateCoachDisplay(coachData);
    } else {
      // Use demo coach data
      updateCoachDisplay({
        name: 'Sarah Johnson',
        specialty: 'Strength Training & Nutrition',
        phone: '+91 9876543210',
        email: 'sarah.johnson@pulsefit.com',
        photo: 'https://via.placeholder.com/80x80?text=SJ'
      });
    }
  } catch (error) {
    console.error('Error loading coach info:', error);
    // Use demo coach data
    updateCoachDisplay({
      name: 'Sarah Johnson',
      specialty: 'Strength Training & Nutrition',
      phone: '+91 9876543210',
      email: 'sarah.johnson@pulsefit.com',
      photo: 'https://via.placeholder.com/80x80?text=SJ'
    });
  }
}

// Update coach display
function updateCoachDisplay(coachData) {
  document.getElementById('coachName').textContent = coachData.name;
  document.getElementById('coachSpecialty').textContent = coachData.specialty;
  document.getElementById('coachPhone').textContent = coachData.phone;
  document.getElementById('coachEmail').textContent = coachData.email;
  document.getElementById('coachPhoto').src = coachData.photo;
}

// Load workout plan
async function loadWorkoutPlan() {
  try {
    const response = await fetch(`http://localhost:5000/api/user/workout-plan/${currentUser.MEMBER_ID || currentUser.member_id}`);
    
    if (response.ok) {
      const workoutData = await response.json();
      updateWorkoutDisplay(workoutData);
    } else {
      // Use demo workout data
      updateWorkoutDisplay({
        name: 'Strength & Cardio Combo',
        duration: '8 weeks',
        description: 'A comprehensive workout plan combining strength training and cardiovascular exercises to build muscle and improve endurance.',
        schedule: [
          { day: 'Monday', workout: 'Upper Body Strength', duration: '60 min' },
          { day: 'Tuesday', workout: 'Cardio HIIT', duration: '45 min' },
          { day: 'Wednesday', workout: 'Lower Body Strength', duration: '60 min' },
          { day: 'Thursday', workout: 'Active Recovery', duration: '30 min' },
          { day: 'Friday', workout: 'Full Body Circuit', duration: '50 min' },
          { day: 'Saturday', workout: 'Cardio Endurance', duration: '40 min' },
          { day: 'Sunday', workout: 'Rest Day', duration: 'Rest' }
        ]
      });
    }
  } catch (error) {
    console.error('Error loading workout plan:', error);
    // Use demo data
    updateWorkoutDisplay({
      name: 'Strength & Cardio Combo',
      duration: '8 weeks',
      description: 'A comprehensive workout plan combining strength training and cardiovascular exercises.',
      schedule: []
    });
  }
}

// Update workout display
function updateWorkoutDisplay(workoutData) {
  document.getElementById('workoutPlanName').textContent = workoutData.name;
  document.getElementById('workoutPlanDuration').textContent = workoutData.duration;
  document.getElementById('workoutPlanDescription').textContent = workoutData.description;
  
  const scheduleContainer = document.getElementById('workoutSchedule');
  scheduleContainer.innerHTML = '';
  
  if (workoutData.schedule && workoutData.schedule.length > 0) {
    workoutData.schedule.forEach(item => {
      const scheduleItem = document.createElement('div');
      scheduleItem.className = 'schedule-item';
      scheduleItem.innerHTML = `
        <div class="schedule-day">${item.day}</div>
        <div class="schedule-workout">${item.workout}</div>
        <div class="schedule-duration">${item.duration}</div>
      `;
      scheduleContainer.appendChild(scheduleItem);
    });
  }
}

// Load nutrition plan
async function loadNutritionPlan() {
  try {
    // Use demo nutrition data
    updateNutritionDisplay({
      daily_calories: '2200 kcal',
      daily_protein: '150g',
      daily_carbs: '250g',
      daily_fats: '80g'
    });
  } catch (error) {
    console.error('Error loading nutrition plan:', error);
  }
}

// Update nutrition display
function updateNutritionDisplay(nutritionData) {
  document.getElementById('dailyCalories').textContent = nutritionData.daily_calories;
  document.getElementById('dailyProtein').textContent = nutritionData.daily_protein;
  document.getElementById('dailyCarbs').textContent = nutritionData.daily_carbs;
  document.getElementById('dailyFats').textContent = nutritionData.daily_fats;
}

// Load recent activity
async function loadRecentActivity() {
  const activities = [
    { type: 'workout', description: 'Completed Upper Body Strength workout', time: '2 hours ago', icon: 'fas fa-dumbbell' },
    { type: 'nutrition', description: 'Logged breakfast - 450 calories', time: '4 hours ago', icon: 'fas fa-utensils' },
    { type: 'goal', description: 'Achieved weekly workout goal!', time: '1 day ago', icon: 'fas fa-trophy' },
    { type: 'session', description: 'Personal training session with Sarah', time: '2 days ago', icon: 'fas fa-user-tie' }
  ];

  const activityList = document.getElementById('activityList');
  activityList.innerHTML = '';

  activities.forEach(activity => {
    const activityItem = document.createElement('div');
    activityItem.className = 'activity-item';
    activityItem.innerHTML = `
      <div class="activity-icon">
        <i class="${activity.icon}"></i>
      </div>
      <div class="activity-content">
        <p class="activity-description">${activity.description}</p>
        <span class="activity-time">${activity.time}</span>
      </div>
    `;
    activityList.appendChild(activityItem);
  });
}

// Load upcoming sessions
async function loadUpcomingSessions() {
  const sessions = [
    { type: 'Personal Training', coach: 'Sarah Johnson', date: '2025-01-10', time: '10:00 AM' },
    { type: 'Nutrition Consultation', coach: 'Dr. Mike Chen', date: '2025-01-12', time: '2:00 PM' },
    { type: 'Group Yoga Class', coach: 'Lisa Park', date: '2025-01-15', time: '6:00 PM' }
  ];

  const sessionsList = document.getElementById('sessionsList');
  sessionsList.innerHTML = '';

  sessions.forEach(session => {
    const sessionItem = document.createElement('div');
    sessionItem.className = 'session-item';
    sessionItem.innerHTML = `
      <div class="session-info">
        <h5>${session.type}</h5>
        <p>with ${session.coach}</p>
        <div class="session-datetime">
          <span><i class="fas fa-calendar"></i> ${new Date(session.date).toLocaleDateString()}</span>
          <span><i class="fas fa-clock"></i> ${session.time}</span>
        </div>
      </div>
      <div class="session-actions">
        <button class="btn-small btn-outline" onclick="rescheduleSession('${session.type}')">Reschedule</button>
      </div>
    `;
    sessionsList.appendChild(sessionItem);
  });
}

// Load dashboard stats
async function loadDashboardStats() {
  // Demo stats
  document.getElementById('workoutsThisMonth').textContent = '12';
  document.getElementById('caloriesBurned').textContent = '8,450';
  document.getElementById('goalsAchieved').textContent = '3';
  
  // Calculate membership days
  const joinDate = new Date('2024-01-15');
  const today = new Date();
  const daysDiff = Math.floor((today - joinDate) / (1000 * 60 * 60 * 24));
  document.getElementById('membershipDays').textContent = daysDiff.toString();
}

// Utility functions
function logout() {
  localStorage.removeItem('gymUserData');
  localStorage.removeItem('authToken');
  window.location.href = 'login.html';
}

function showNotification(message, type = 'info') {
  // Simple notification system
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Action functions (placeholders)
function editProfile() { showNotification('Profile editing feature coming soon!'); }
function scheduleSession() { showNotification('Session scheduling feature coming soon!'); }
function messageCoach() { showNotification('Coach messaging feature coming soon!'); }
function viewAllWorkouts() { showNotification('Workout library feature coming soon!'); }
function startWorkout() { showNotification('Workout tracker feature coming soon!'); }
function viewProgress() { showNotification('Progress tracking feature coming soon!'); }
function viewMealPlan() { showNotification('Meal plan feature coming soon!'); }
function logMeal() { showNotification('Meal logging feature coming soon!'); }
function bookSession() { showNotification('Session booking feature coming soon!'); }
function rescheduleSession(type) { showNotification(`Rescheduling ${type} feature coming soon!`); }

// Mobile menu toggle
document.getElementById('mobileMenuToggle')?.addEventListener('click', function() {
  document.querySelector('.nav').classList.toggle('active');
  this.classList.toggle('active');
});

// Back to top button
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', function() {
  if (window.pageYOffset > 300) {
    backToTop?.classList.add('visible');
  } else {
    backToTop?.classList.remove('visible');
  }
});

backToTop?.addEventListener('click', function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
