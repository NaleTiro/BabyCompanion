import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../auth/superbase';

const { width } = Dimensions.get('window');

export default function Dashboard({ navigation }) {
  const [activeTab, setActiveTab] = useState('Today');
  const [babies, setBabies] = useState([]);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [showBabyDropdown, setShowBabyDropdown] = useState(false);
  const [upcomingAppointment, setUpcomingAppointment] = useState(null);
  const [lastFeeding, setLastFeeding] = useState(null);
  const [lastSleep, setLastSleep] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const userName = navigation.user?.user_metadata?.full_name || 'User';

  useEffect(() => {
    loadBabies();
    loadUpcomingAppointment();
    loadLastFeeding();
    loadLastSleep();

    // Update time every second for live age calculation
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Real-time subscription for babies
    const babiesSubscription = supabase
      .channel('babies_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'babies' },
        () => {
          loadBabies();
        }
      )
      .subscribe();

    // Real-time subscription for appointments
    const appointmentsSubscription = supabase
      .channel('appointments_dashboard')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'appointments' },
        () => {
          loadUpcomingAppointment();
        }
      )
      .subscribe();

    // Real-time subscription for feeding
    const feedingSubscription = supabase
      .channel('feeding_dashboard')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'feeding_activities' },
        () => {
          loadLastFeeding();
        }
      )
      .subscribe();

    // Real-time subscription for sleep
    const sleepSubscription = supabase
      .channel('sleep_dashboard')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'sleep_activities' },
        () => {
          loadLastSleep();
        }
      )
      .subscribe();

    return () => {
      clearInterval(timeInterval);
      babiesSubscription.unsubscribe();
      appointmentsSubscription.unsubscribe();
      feedingSubscription.unsubscribe();
      sleepSubscription.unsubscribe();
    };
  }, []);

  const loadBabies = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('babies')
        .select('*')
        .eq('user_id', user.id)
        .order('is_selected', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBabies(data || []);
      if (data && data.length > 0) {
        // Find the selected baby, or default to first
        const selected = data.find(baby => baby.is_selected) || data[0];
        setSelectedBaby(selected);
      }
    } catch (error) {
      console.error('Error loading babies:', error);
    }
  };

  const selectBaby = async (baby) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Unselect all babies first
      await supabase
        .from('babies')
        .update({ is_selected: false })
        .eq('user_id', user.id);

      // Select the chosen baby
      const { error } = await supabase
        .from('babies')
        .update({ is_selected: true })
        .eq('id', baby.id);

      if (error) throw error;

      setSelectedBaby(baby);
      setShowBabyDropdown(false);
      loadLastFeeding();
      loadLastSleep();
    } catch (error) {
      console.error('Error selecting baby:', error);
    }
  };

  const loadUpcomingAppointment = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const now = new Date().toISOString();
      
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('user_id', user.id)
        .gte('appointment_date', now)
        .order('appointment_date', { ascending: true })
        .limit(1);

      if (error) throw error;
      setUpcomingAppointment(data && data.length > 0 ? data[0] : null);
    } catch (error) {
      console.error('Error loading appointment:', error);
    }
  };

  const loadLastFeeding = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('feeding_activities')
        .select('*')
        .eq('user_id', user.id)
        .order('fed_at', { ascending: false })
        .limit(1);

      if (error) throw error;
      setLastFeeding(data && data.length > 0 ? data[0] : null);
    } catch (error) {
      console.error('Error loading feeding:', error);
    }
  };

  const loadLastSleep = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('sleep_activities')
        .select('*')
        .eq('user_id', user.id)
        .order('start_time', { ascending: false })
        .limit(1);

      if (error) throw error;
      setLastSleep(data && data.length > 0 ? data[0] : null);
    } catch (error) {
      console.error('Error loading sleep:', error);
    }
  };

  const calculateAge = (birthDate) => {
    if (!birthDate) return { months: 0, days: 0 };
    
    const birth = new Date(birthDate);
    const now = currentTime;
    
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();
    
    if (days < 0) {
      months--;
      const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += lastMonth.getDate();
    }
    
    if (months < 0) {
      years--;
      months += 12;
    }
    
    const totalMonths = years * 12 + months;
    return { months: totalMonths, days };
  };

  const formatAppointmentDate = (dateString) => {
    const date = new Date(dateString);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return { month, day, time };
  };

  const getTimeUntilAppointment = (appointmentDate) => {
    const now = currentTime;
    const appointment = new Date(appointmentDate);
    const diff = appointment - now;

    if (diff < 0) return 'Past';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `in ${days}d ${hours}h`;
    if (hours > 0) return `in ${hours}h ${minutes}m`;
    return `in ${minutes}m`;
  };

  const getTimeAgo = (dateString) => {
    const now = currentTime;
    const past = new Date(dateString);
    const diff = now - past;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}hr ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const formatDuration = (minutes) => {
    if (!minutes) return '--';
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    if (hours > 0) {
      return `${hours}hr ${mins}min`;
    }
    return `${mins}min`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.toggleDrawer()} style={styles.menuButton}>
            <MaterialCommunityIcons name="menu" size={28} color="#333" />
          </TouchableOpacity>
          {selectedBaby && selectedBaby.picture_url ? (
            <Image
              source={{ uri: selectedBaby.picture_url }}
              style={styles.profileImage}
            />
          ) : (
            <View style={[styles.profileImage, styles.noImagePlaceholder]}>
              <MaterialCommunityIcons name="baby-face" size={24} color="#999" />
            </View>
          )}
          {babies.length > 1 && (
            <TouchableOpacity 
              style={styles.dropdownButton}
              onPress={() => setShowBabyDropdown(!showBabyDropdown)}
            >
              <MaterialCommunityIcons 
                name={showBabyDropdown ? "chevron-up" : "chevron-down"} 
                size={20} 
                color="#333" 
              />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Baby Dropdown Menu */}
        {showBabyDropdown && babies.length > 1 && (
          <View style={styles.babyDropdownContainer}>
            <View style={styles.babyDropdown}>
              <Text style={styles.dropdownTitle}>Select Baby</Text>
              {babies.map((baby) => (
                <TouchableOpacity
                  key={baby.id}
                  style={[
                    styles.dropdownItem,
                    selectedBaby?.id === baby.id && styles.dropdownItemActive
                  ]}
                  onPress={() => selectBaby(baby)}
                >
                  {baby.picture_url ? (
                    <Image
                      source={{ uri: baby.picture_url }}
                      style={styles.dropdownBabyImage}
                    />
                  ) : (
                    <View style={[styles.dropdownBabyImage, styles.noImagePlaceholder]}>
                      <MaterialCommunityIcons name="baby-face" size={20} color="#999" />
                    </View>
                  )}
                  <View style={styles.dropdownBabyInfo}>
                    <Text style={styles.dropdownBabyName}>{baby.full_name}</Text>
                    <Text style={styles.dropdownBabyAge}>
                      {(() => {
                        const age = calculateAge(baby.birth_date);
                        return `${age.months}m ${age.days}d old`;
                      })()}
                    </Text>
                  </View>
                  {selectedBaby?.id === baby.id && (
                    <MaterialCommunityIcons name="check-circle" size={24} color="#5C6BC0" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Moments')}>
            <MaterialCommunityIcons name="camera" size={24} color="#333" />
            <Text style={styles.iconLabel}>Moments</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Notifications')}>
            <MaterialCommunityIcons name="bell-outline" size={24} color="#333" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.babyInfo}>
        <Text style={styles.babyName}>
          {selectedBaby ? selectedBaby.full_name : 'No baby added yet'}
        </Text>
        {selectedBaby && (
          <View style={styles.babyAge}>
            <MaterialCommunityIcons name="cake-variant" size={14} color="#666" />
            <Text style={styles.babyAgeText}>
              {(() => {
                const age = calculateAge(selectedBaby.birth_date);
                return `${age.months} ${age.months === 1 ? 'month' : 'months'} ${age.days} ${age.days === 1 ? 'day' : 'days'} old`;
              })()}
            </Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Upcoming Appointment */}
        {upcomingAppointment && (
          <TouchableOpacity 
            style={styles.appointmentBanner} 
            onPress={() => navigation.navigate('Appointments')}
          >
            <View style={styles.appointmentLeft}>
              <View style={styles.appointmentDateBox}>
                <Text style={styles.appointmentMonth}>
                  {formatAppointmentDate(upcomingAppointment.appointment_date).month}
                </Text>
                <Text style={styles.appointmentDay}>
                  {formatAppointmentDate(upcomingAppointment.appointment_date).day}
                </Text>
              </View>
              <View style={styles.appointmentInfo}>
                <Text style={styles.appointmentTitle}>{upcomingAppointment.title}</Text>
                <Text style={styles.appointmentTime}>
                  {formatAppointmentDate(upcomingAppointment.appointment_date).time} • {getTimeUntilAppointment(upcomingAppointment.appointment_date)}
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#E8B17F" />
          </TouchableOpacity>
        )}

        {/* Baby Stats */}
        {selectedBaby && (
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <MaterialCommunityIcons name="human-male-height" size={32} color="#5C6BC0" />
              <Text style={styles.statValue}>{selectedBaby.height || '--'}</Text>
              <Text style={styles.statLabel}>Height (cm)</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialCommunityIcons name="weight-kilogram" size={32} color="#FF9800" />
              <Text style={styles.statValue}>{selectedBaby.weight || '--'}</Text>
              <Text style={styles.statLabel}>Weight (kg)</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialCommunityIcons name="calendar-heart" size={32} color="#E91E63" />
              <Text style={styles.statValue}>
                {(() => {
                  const age = calculateAge(selectedBaby.birth_date);
                  return age.months;
                })()}
              </Text>
              <Text style={styles.statLabel}>Months Old</Text>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.quickActionsTitle}>Quick Actions</Text>
          <View style={styles.quickActionsRow}>
            <TouchableOpacity 
              style={[styles.quickActionButton, { backgroundColor: '#FFF3E0' }]}
              onPress={() => navigation.navigate('Feeding')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#FFA000' }]}>
                <MaterialCommunityIcons name="baby-bottle" size={28} color="#FFF" />
              </View>
              <Text style={styles.quickActionLabel}>Feeding</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.quickActionButton, { backgroundColor: '#F3E5F5' }]}
              onPress={() => navigation.navigate('Sleep')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#9C27B0' }]}>
                <MaterialCommunityIcons name="sleep" size={28} color="#FFF" />
              </View>
              <Text style={styles.quickActionLabel}>Sleep</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.quickActionButton, { backgroundColor: '#FFF0F5' }]}
              onPress={() => navigation.navigate('Moments')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#FF69B4' }]}>
                <MaterialCommunityIcons name="camera" size={28} color="#FFF" />
              </View>
              <Text style={styles.quickActionLabel}>Moments</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Today Section */}
        <View style={styles.todayHeader}>
          <Text style={styles.todayTitle}>Today</Text>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterText}>Filter</Text>
            <MaterialCommunityIcons name="chevron-down" size={16} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Activity Cards */}
        <View style={styles.cardsContainer}>
          <TouchableOpacity 
            style={[styles.activityCard, { borderLeftColor: '#FFC107' }]}
            onPress={() => navigation.navigate('Feeding')}
          >
            <Text style={styles.cardTitle}>Last Fed Time</Text>
            <Text style={styles.cardTime}>
              {lastFeeding ? getTimeAgo(lastFeeding.fed_at) : 'No data'}
            </Text>
            <View style={[styles.cardBadge, { backgroundColor: '#FFC107' }]}>
              <Text style={styles.badgeText}>
                {lastFeeding?.amount_ml || lastFeeding?.duration_minutes || '--'}
              </Text>
              <Text style={styles.badgeLabel}>
                {lastFeeding?.amount_ml ? 'ml' : lastFeeding?.duration_minutes ? 'min' : ''}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.activityCard, { borderLeftColor: '#9C27B0' }]}
            onPress={() => navigation.navigate('Sleep')}
          >
            <Text style={styles.cardTitle}>Sleep</Text>
            <Text style={styles.cardTime}>
              {lastSleep ? getTimeAgo(lastSleep.start_time) : 'No data'}
            </Text>
            <View style={[styles.cardBadge, { backgroundColor: '#9C27B0' }]}>
              <Text style={styles.badgeText}>
                {formatDuration(lastSleep?.duration_minutes)}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Play Activity Chart */}
        <View style={styles.chartContainer}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Play activity</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#666" />
          </View>
          
          <Text style={styles.chartSubtitle}>Mins.</Text>
          
          {/* Chart */}
          <View style={styles.chart}>
            {/* Y-axis labels */}
            <View style={styles.yAxis}>
              <Text style={styles.yAxisLabel}>40</Text>
              <Text style={styles.yAxisLabel}>30</Text>
              <Text style={styles.yAxisLabel}>20</Text>
              <Text style={styles.yAxisLabel}>10</Text>
              <Text style={styles.yAxisLabel}>0</Text>
            </View>

            {/* Bars */}
            <View style={styles.barsContainer}>
              {['9 AM', '10 AM', '12 AM', '2 PM', '4 PM', '5 PM', '7 PM'].map((time, index) => (
                <View key={index} style={styles.barGroup}>
                  <View style={styles.barStack}>
                    {index === 1 && (
                      <>
                        <View style={[styles.bar, { height: 60, backgroundColor: '#5C6BC0' }]} />
                        <View style={[styles.bar, { height: 40, backgroundColor: '#42A5F5' }]} />
                        <View style={[styles.bar, { height: 20, backgroundColor: '#26C6DA' }]} />
                      </>
                    )}
                    {index === 2 && (
                      <>
                        <View style={[styles.bar, { height: 30, backgroundColor: '#5C6BC0' }]} />
                        <View style={[styles.bar, { height: 25, backgroundColor: '#42A5F5' }]} />
                      </>
                    )}
                    {index === 3 && (
                      <>
                        <View style={[styles.bar, { height: 70, backgroundColor: '#5C6BC0' }]} />
                        <View style={[styles.bar, { height: 50, backgroundColor: '#42A5F5' }]} />
                      </>
                    )}
                    {index === 4 && (
                      <>
                        <View style={[styles.bar, { height: 45, backgroundColor: '#5C6BC0' }]} />
                        <View style={[styles.bar, { height: 30, backgroundColor: '#42A5F5' }]} />
                      </>
                    )}
                    {index === 5 && (
                      <>
                        <View style={[styles.bar, { height: 80, backgroundColor: '#5C6BC0' }]} />
                        <View style={[styles.bar, { height: 35, backgroundColor: '#42A5F5' }]} />
                      </>
                    )}
                  </View>
                  <Text style={styles.xAxisLabel}>{time}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Legend */}
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#26C6DA' }]} />
              <Text style={styles.legendText}>Solo play</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#42A5F5' }]} />
              <Text style={styles.legendText}>Parent play</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#5C6BC0' }]} />
              <Text style={styles.legendText}>Outdoor play</Text>
            </View>
          </View>
        </View>

        {/* Weekly Report */}
        <TouchableOpacity style={styles.weeklyReport}>
          <View>
            <Text style={styles.weeklyTitle}>Weekly report</Text>
            {selectedBaby && (
              <Text style={styles.weeklySubtitle}>
                {(() => {
                  const age = calculateAge(selectedBaby.birth_date);
                  const weeks = Math.floor((age.months * 30 + age.days) / 7);
                  return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} old`;
                })()}
              </Text>
            )}
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#666" />
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Dashboard')}>
          <MaterialCommunityIcons name="calendar-today" size={24} color="#5C6BC0" />
          <Text style={[styles.navText, { color: '#5C6BC0' }]}>Today</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Articles')}>
          <MaterialCommunityIcons name="book-open-page-variant" size={24} color="#999" />
          <Text style={styles.navText}>Articles</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.addButtonNav} onPress={() => navigation.navigate('AddBaby')}>
          <MaterialCommunityIcons name="plus" size={32} color="#FFF" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Community')}>
          <MaterialCommunityIcons name="account-group-outline" size={24} color="#999" />
          <Text style={styles.navText}>Community</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
          <MaterialCommunityIcons name="account-outline" size={24} color="#999" />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#FFF',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    marginRight: 15,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
  },
  noImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -8,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  dropdownButton: {
    padding: 4,
    marginLeft: 4,
  },
  babyDropdownContainer: {
    position: 'absolute',
    top: 70,
    left: 16,
    right: 16,
    zIndex: 1000,
  },
  babyDropdown: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  dropdownTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 4,
  },
  dropdownItemActive: {
    backgroundColor: '#F0F0FF',
  },
  dropdownBabyImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  dropdownBabyInfo: {
    flex: 1,
  },
  dropdownBabyName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  dropdownBabyAge: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  iconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  iconLabel: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  babyInfo: {
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  babyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  babyAge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  babyAgeText: {
    fontSize: 13,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  appointmentBanner: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginTop: 15,
    marginBottom: 10,
    borderRadius: 15,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#E8B17F',
  },
  appointmentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  appointmentDateBox: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: '#FFF5E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  appointmentMonth: {
    fontSize: 10,
    color: '#E8B17F',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  appointmentDay: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  appointmentTime: {
    fontSize: 13,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 10,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  quickActionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
    marginTop: 10,
  },
  quickActionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  quickActionButton: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  quickActionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginTop: 4,
  },
  todayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  todayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  filterText: {
    fontSize: 14,
    color: '#666',
  },
  cardsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  activityCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  cardTime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  cardBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  badgeLabel: {
    color: '#FFF',
    fontSize: 11,
    marginLeft: 4,
  },
  chartContainer: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  chartSubtitle: {
    fontSize: 11,
    color: '#999',
    marginBottom: 10,
  },
  chart: {
    flexDirection: 'row',
    height: 140,
    marginBottom: 15,
  },
  yAxis: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: 8,
    paddingVertical: 5,
  },
  yAxisLabel: {
    fontSize: 10,
    color: '#999',
  },
  barsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  barGroup: {
    alignItems: 'center',
    flex: 1,
  },
  barStack: {
    alignItems: 'center',
    marginBottom: 5,
    minHeight: 100,
    justifyContent: 'flex-end',
  },
  bar: {
    width: 8,
    borderRadius: 4,
    marginTop: 2,
  },
  xAxisLabel: {
    fontSize: 9,
    color: '#999',
    marginTop: 5,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
  },
  weeklyReport: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  weeklyTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  weeklySubtitle: {
    fontSize: 12,
    color: '#666',
  },
  bottomPadding: {
    height: 20,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  navText: {
    fontSize: 10,
    color: '#999',
  },
  addButtonNav: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#5C6BC0',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -25,
    shadowColor: '#5C6BC0',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
});
