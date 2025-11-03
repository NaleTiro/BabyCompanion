-- Create email function for appointment booking confirmations
-- This uses Supabase Edge Functions to send beautiful HTML emails

-- First, create a function to send appointment confirmation email
CREATE OR REPLACE FUNCTION send_appointment_confirmation_email()
RETURNS TRIGGER AS $$
DECLARE
  user_email TEXT;
  user_name TEXT;
  doctor_info RECORD;
  appointment_date_formatted TEXT;
  appointment_time_formatted TEXT;
BEGIN
  -- Only send email for new appointments (INSERT)
  IF (TG_OP = 'INSERT') THEN
    
    -- Get user email from auth.users
    SELECT email INTO user_email
    FROM auth.users
    WHERE id = NEW.user_id;
    
    -- Get user name from users table
    SELECT full_name INTO user_name
    FROM public.users
    WHERE id = NEW.user_id;
    
    -- Get doctor information
    SELECT 
      full_name,
      specialization,
      hospital_name,
      hospital_address,
      phone_number,
      consultation_fee
    INTO doctor_info
    FROM public.doctors
    WHERE id = NEW.doctor_id;
    
    -- Format date and time
    appointment_date_formatted := TO_CHAR(NEW.appointment_date, 'Day, DD Month YYYY');
    appointment_time_formatted := TO_CHAR(NEW.appointment_date, 'HH24:MI');
    
    -- Insert into a queue table that will be processed by Edge Function
    INSERT INTO public.email_queue (
      recipient_email,
      recipient_name,
      email_type,
      email_data,
      created_at
    ) VALUES (
      user_email,
      COALESCE(user_name, 'Parent'),
      'appointment_confirmation',
      jsonb_build_object(
        'appointment_title', NEW.title,
        'appointment_type', NEW.appointment_type,
        'appointment_date', appointment_date_formatted,
        'appointment_time', appointment_time_formatted,
        'doctor_name', doctor_info.full_name,
        'doctor_specialization', doctor_info.specialization,
        'hospital_name', doctor_info.hospital_name,
        'hospital_address', doctor_info.hospital_address,
        'hospital_phone', doctor_info.phone_number,
        'consultation_fee', doctor_info.consultation_fee,
        'notes', COALESCE(NEW.notes, 'No additional notes'),
        'appointment_id', NEW.id
      ),
      NOW()
    );
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create email queue table
CREATE TABLE IF NOT EXISTS public.email_queue (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  recipient_email TEXT NOT NULL,
  recipient_name TEXT,
  email_type TEXT NOT NULL,
  email_data JSONB NOT NULL,
  sent BOOLEAN DEFAULT false,
  sent_at TIMESTAMP WITH TIME ZONE,
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_email_queue_sent ON public.email_queue(sent, created_at);

-- Enable RLS on email_queue
ALTER TABLE public.email_queue ENABLE ROW LEVEL SECURITY;

-- Only allow system to manage emails
DROP POLICY IF EXISTS "System can manage email queue" ON public.email_queue;

CREATE POLICY "System can manage email queue"
  ON public.email_queue
  FOR ALL
  USING (false);

-- Create trigger on appointments table
DROP TRIGGER IF EXISTS appointment_confirmation_email_trigger ON public.appointments;

CREATE TRIGGER appointment_confirmation_email_trigger
  AFTER INSERT ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION send_appointment_confirmation_email();

-- Create a function to generate HTML email template
CREATE OR REPLACE FUNCTION generate_appointment_email_html(email_data JSONB)
RETURNS TEXT AS $$
DECLARE
  html_template TEXT;
BEGIN
  html_template := '
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Appointment Confirmed - Baby Companion</title>
  <style>
    @import url("https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap");
    
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: "Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px 20px;
      line-height: 1.6;
    }
    .email-wrapper { 
      max-width: 650px; 
      margin: 0 auto; 
      background: #FAFAFA; 
      border-radius: 24px; 
      overflow: hidden; 
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    
    /* Animated Header */
    .header { 
      background: linear-gradient(135deg, #E8B17F 0%, #D4A574 50%, #C89865 100%); 
      padding: 50px 30px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .header::before {
      content: "";
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      animation: pulse 4s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 0.5; }
      50% { transform: scale(1.1); opacity: 0.8; }
    }
    
    .logo-container { 
      position: relative;
      width: 140px; 
      height: 140px; 
      margin: 0 auto 24px;
      background: white;
      border-radius: 50%;
      padding: 8px;
      box-shadow: 0 15px 35px rgba(0,0,0,0.2), 0 5px 15px rgba(0,0,0,0.1);
      animation: float 3s ease-in-out infinite;
    }
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
    }
    .logo-container img { 
      width: 100%; 
      height: 100%; 
      object-fit: cover; 
      border-radius: 50%;
    }
    .header h1 { 
      color: white; 
      font-size: 32px; 
      font-weight: 700;
      margin-bottom: 8px;
      text-shadow: 0 2px 10px rgba(0,0,0,0.2);
      position: relative;
    }
    .header p { 
      color: rgba(255,255,255,0.95); 
      font-size: 17px;
      font-weight: 300;
      position: relative;
    }
    
    /* Content Area */
    .content { 
      padding: 50px 35px;
      background: white;
    }
    
    /* Success Animation */
    .success-badge { 
      width: 100px; 
      height: 100px; 
      margin: 0 auto 30px;
      background: linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 30px rgba(76, 175, 80, 0.4);
      animation: successPop 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
      position: relative;
    }
    @keyframes successPop {
      0% { transform: scale(0) rotate(0deg); }
      50% { transform: scale(1.2) rotate(180deg); }
      100% { transform: scale(1) rotate(360deg); }
    }
    .success-badge::after {
      content: "";
      position: absolute;
      width: 120%;
      height: 120%;
      border: 3px solid rgba(76, 175, 80, 0.3);
      border-radius: 50%;
      animation: ripple 1.5s ease-out infinite;
    }
    @keyframes ripple {
      0% { transform: scale(1); opacity: 1; }
      100% { transform: scale(1.4); opacity: 0; }
    }
    .success-badge svg { 
      width: 55px; 
      height: 55px; 
      fill: white;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
    }
    
    .title { 
      font-size: 30px; 
      color: #1A1A1A; 
      text-align: center; 
      margin-bottom: 12px; 
      font-weight: 700;
      background: linear-gradient(135deg, #E8B17F 0%, #C89865 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .subtitle { 
      font-size: 17px; 
      color: #666; 
      text-align: center; 
      margin-bottom: 40px;
      font-weight: 400;
    }
    
    /* Appointment Card - Premium Design */
    .appointment-card { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 20px; 
      padding: 0;
      margin-bottom: 30px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(102, 126, 234, 0.3);
      position: relative;
    }
    .appointment-card::before {
      content: "";
      position: absolute;
      top: 0;
      right: 0;
      width: 200px;
      height: 200px;
      background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%);
      border-radius: 50%;
      transform: translate(30%, -30%);
    }
    .appointment-header {
      background: rgba(255,255,255,0.15);
      padding: 20px 25px;
      border-bottom: 1px solid rgba(255,255,255,0.2);
      position: relative;
    }
    .appointment-header h3 {
      color: white;
      font-size: 18px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .appointment-row { 
      display: flex; 
      justify-content: space-between; 
      align-items: center;
      padding: 18px 25px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      position: relative;
      transition: background 0.3s ease;
    }
    .appointment-row:hover {
      background: rgba(255,255,255,0.08);
    }
    .appointment-row:last-child { 
      border-bottom: none; 
    }
    .appointment-label { 
      font-size: 15px; 
      color: rgba(255,255,255,0.8); 
      font-weight: 400;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .appointment-value { 
      font-size: 16px; 
      color: white; 
      font-weight: 600;
      text-align: right;
    }
    .icon-badge {
      width: 32px;
      height: 32px;
      background: rgba(255,255,255,0.2);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
    }
    
    /* Doctor Card - Elegant */
    .doctor-card { 
      background: linear-gradient(135deg, #5C6BC0 0%, #3F51B5 50%, #303F9F 100%);
      border-radius: 20px; 
      padding: 28px;
      margin-bottom: 30px;
      color: white;
      box-shadow: 0 10px 40px rgba(92, 107, 192, 0.3);
      position: relative;
      overflow: hidden;
    }
    .doctor-card::before {
      content: "";
      position: absolute;
      bottom: -50px;
      right: -50px;
      width: 200px;
      height: 200px;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      border-radius: 50%;
    }
    .doctor-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
      position: relative;
    }
    .doctor-icon {
      width: 60px;
      height: 60px;
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .doctor-card h3 { 
      font-size: 22px; 
      margin: 0;
      font-weight: 600;
      position: relative;
    }
    .doctor-card p { 
      font-size: 15px; 
      opacity: 0.95; 
      margin: 6px 0;
      position: relative;
    }
    .specialization-badge {
      display: inline-block;
      background: rgba(255,255,255,0.25);
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
      margin-top: 8px;
    }
    
    /* Location Card - Modern */
    .location-card { 
      background: linear-gradient(135deg, #FFE0B2 0%, #FFCC80 100%);
      border-radius: 20px; 
      padding: 28px;
      margin-bottom: 30px;
      box-shadow: 0 8px 30px rgba(255, 152, 0, 0.2);
      position: relative;
      overflow: hidden;
    }
    .location-card::before {
      content: "";
      position: absolute;
      top: -30px;
      left: -30px;
      width: 150px;
      height: 150px;
      background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%);
      border-radius: 50%;
    }
    .location-card h4 { 
      color: #E65100; 
      font-size: 18px; 
      margin-bottom: 16px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
      position: relative;
    }
    .location-card p { 
      color: #5D4037; 
      font-size: 15px; 
      line-height: 1.8; 
      margin: 10px 0;
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .location-card p strong {
      font-weight: 600;
    }
    
    /* Notes Section - Soft */
    .notes-section { 
      background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
      border-radius: 20px; 
      padding: 28px;
      margin-bottom: 30px;
      border-left: 4px solid #4CAF50;
      box-shadow: 0 8px 30px rgba(76, 175, 80, 0.15);
    }
    .notes-section h4 { 
      color: #2E7D32; 
      font-size: 18px; 
      margin-bottom: 12px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .notes-section p { 
      color: #1B5E20; 
      font-size: 15px; 
      line-height: 1.8;
      font-style: italic;
    }
    
    .divider { 
      height: 2px; 
      background: linear-gradient(90deg, transparent 0%, #E0E0E0 50%, transparent 100%);
      margin: 35px 0;
    }
    
    /* Reminders - Important */
    .reminders-card { 
      background: linear-gradient(135deg, #FFF8E1 0%, #FFECB3 100%);
      border-radius: 20px; 
      padding: 28px;
      margin-bottom: 30px;
      border-left: 4px solid #FFA000;
      box-shadow: 0 8px 30px rgba(255, 160, 0, 0.15);
    }
    .reminders-card h4 { 
      color: #E65100; 
      margin-bottom: 18px;
      font-size: 18px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .reminders-card ul { 
      color: #5D4037; 
      font-size: 15px; 
      line-height: 2; 
      margin-left: 20px;
      list-style: none;
      padding: 0;
    }
    .reminders-card li {
      padding-left: 30px;
      position: relative;
      margin: 12px 0;
    }
    .reminders-card li::before {
      content: "✓";
      position: absolute;
      left: 0;
      color: #FF6F00;
      font-weight: bold;
      font-size: 18px;
    }
    
    /* Footer - Professional */
    .footer { 
      background: linear-gradient(135deg, #37474F 0%, #263238 100%);
      padding: 40px 35px;
      text-align: center;
    }
    .footer-logo {
      width: 60px;
      height: 60px;
      margin: 0 auto 20px;
      background: white;
      border-radius: 50%;
      padding: 5px;
    }
    .footer-logo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 50%;
    }
    .footer p { 
      color: #ECEFF1; 
      font-size: 15px; 
      margin: 10px 0;
      font-weight: 300;
    }
    .footer p strong {
      font-weight: 600;
      color: white;
    }
    .social-links { 
      margin: 25px 0;
      display: flex;
      justify-content: center;
      gap: 15px;
    }
    .social-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      background: rgba(255,255,255,0.1);
      border-radius: 50%;
      color: #E8B17F;
      text-decoration: none;
      transition: all 0.3s ease;
      font-size: 18px;
    }
    .social-link:hover {
      background: #E8B17F;
      color: white;
      transform: translateY(-3px);
    }
    .copyright {
      font-size: 13px;
      color: #B0BEC5;
      margin-top: 25px;
      padding-top: 25px;
      border-top: 1px solid rgba(255,255,255,0.1);
    }
    
    /* Responsive */
    @media only screen and (max-width: 600px) {
      body { padding: 20px 10px; }
      .content { padding: 35px 20px; }
      .title { font-size: 24px; }
      .appointment-row { flex-direction: column; gap: 8px; align-items: flex-start; }
      .appointment-value { text-align: left; }
    }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <!-- Animated Header -->
    <div class="header">
      <div class="logo-container">
        <img src="https://uwysjzlowydatulhqjzg.supabase.co/storage/v1/object/public/Baby-Companion/logo.jpg" alt="Baby Companion Logo">
      </div>
      <h1>Baby Companion</h1>
      <p>Your trusted parenting partner</p>
    </div>

    <!-- Main Content -->
    <div class="content">
      <!-- Success Badge with Animation -->
      <div class="success-badge">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
        </svg>
      </div>

      <h2 class="title">Appointment Confirmed!</h2>
      <p class="subtitle">Your appointment has been successfully booked ✨</p>

      <!-- Premium Appointment Card -->
      <div class="appointment-card">
        <div class="appointment-header">
          <h3><span>📅</span> Appointment Details</h3>
        </div>
        <div class="appointment-row">
          <span class="appointment-label">
            <span class="icon-badge">🏥</span>
            Appointment Type
          </span>
          <span class="appointment-value">' || (email_data->>'appointment_type') || '</span>
        </div>
        <div class="appointment-row">
          <span class="appointment-label">
            <span class="icon-badge">📆</span>
            Date
          </span>
          <span class="appointment-value">' || (email_data->>'appointment_date') || '</span>
        </div>
        <div class="appointment-row">
          <span class="appointment-label">
            <span class="icon-badge">⏰</span>
            Time
          </span>
          <span class="appointment-value">' || (email_data->>'appointment_time') || '</span>
        </div>
        <div class="appointment-row">
          <span class="appointment-label">
            <span class="icon-badge">💰</span>
            Consultation Fee
          </span>
          <span class="appointment-value">R' || (email_data->>'consultation_fee') || '</span>
        </div>
      </div>

      <!-- Elegant Doctor Card -->
      <div class="doctor-card">
        <div class="doctor-header">
          <div class="doctor-icon">👨‍⚕️</div>
          <div>
            <h3>' || (email_data->>'doctor_name') || '</h3>
            <span class="specialization-badge">' || (email_data->>'doctor_specialization') || '</span>
          </div>
        </div>
      </div>

      <!-- Modern Location Card -->
      <div class="location-card">
        <h4><span>📍</span> Location Details</h4>
        <p><strong>' || (email_data->>'hospital_name') || '</strong></p>
        <p>🏢 ' || (email_data->>'hospital_address') || '</p>
        <p>📞 ' || (email_data->>'hospital_phone') || '</p>
      </div>

      <!-- Notes Section -->
      ' || CASE 
        WHEN (email_data->>'notes') != 'No additional notes' THEN
          '<div class="notes-section">
            <h4><span>📝</span> Additional Notes</h4>
            <p>' || (email_data->>'notes') || '</p>
          </div>'
        ELSE ''
      END || '

      <div class="divider"></div>

      <!-- Important Reminders -->
      <div class="reminders-card">
        <h4><span>⚠️</span> Important Reminders</h4>
        <ul>
          <li>Please arrive 15 minutes before your appointment time</li>
          <li>Bring your baby''s medical records and vaccination card</li>
          <li>If you need to cancel or reschedule, please notify us at least 24 hours in advance</li>
          <li>Wear a mask and maintain social distancing at the facility</li>
        </ul>
      </div>
    </div>

    <!-- Premium Footer -->
    <div class="footer">
      <div class="footer-logo">
        <img src="https://uwysjzlowydatulhqjzg.supabase.co/storage/v1/object/public/Baby-Companion/logo.jpg" alt="Baby Companion">
      </div>
      <p><strong>Baby Companion Team</strong></p>
      <p>Making parenting easier, one day at a time 👶💙</p>
      
      <div class="social-links">
        <a href="#" class="social-link">📘</a>
        <a href="#" class="social-link">📷</a>
        <a href="#" class="social-link">🐦</a>
        <a href="#" class="social-link">💬</a>
      </div>
      
      <p class="copyright">
        This is an automated email. Please do not reply.<br>
        © 2025 Baby Companion. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>';

  RETURN html_template;
END;
$$ LANGUAGE plpgsql;
