-- ====================================================
-- CREATE ARTICLES TABLES FOR BABY COMPANION APP
-- Run this in Supabase SQL Editor
-- ====================================================

-- Articles Table
CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  author_role TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Newborn', 'Feeding', 'Sleep', 'Development', 'Health')),
  summary TEXT NOT NULL,
  full_content TEXT NOT NULL,
  image_url TEXT,
  read_time TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0
);

-- Article Likes Table
CREATE TABLE IF NOT EXISTS article_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(article_id, user_id)
);

-- Article Comments Table
CREATE TABLE IF NOT EXISTS article_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================
-- INDEXES for better performance
-- ====================================================

CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_article_likes_article_id ON article_likes(article_id);
CREATE INDEX IF NOT EXISTS idx_article_likes_user_id ON article_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_article_comments_article_id ON article_comments(article_id);
CREATE INDEX IF NOT EXISTS idx_article_comments_created_at ON article_comments(created_at DESC);

-- ====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================

-- Enable RLS
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_comments ENABLE ROW LEVEL SECURITY;

-- Articles: Everyone can read
CREATE POLICY "Anyone can view articles"
ON articles FOR SELECT
TO public
USING (true);

-- Article Likes: Users can view all likes
CREATE POLICY "Users can view all likes"
ON article_likes FOR SELECT
TO authenticated
USING (true);

-- Article Likes: Users can like articles
CREATE POLICY "Users can like articles"
ON article_likes FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Article Likes: Users can unlike their own likes
CREATE POLICY "Users can unlike articles"
ON article_likes FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Article Comments: Everyone can view comments
CREATE POLICY "Anyone can view comments"
ON article_comments FOR SELECT
TO public
USING (true);

-- Article Comments: Authenticated users can add comments
CREATE POLICY "Users can add comments"
ON article_comments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Article Comments: Users can update their own comments
CREATE POLICY "Users can update own comments"
ON article_comments FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Article Comments: Users can delete their own comments
CREATE POLICY "Users can delete own comments"
ON article_comments FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ====================================================
-- FUNCTIONS to update counts automatically
-- ====================================================

-- Function to update article likes count
CREATE OR REPLACE FUNCTION update_article_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE articles 
    SET likes_count = likes_count + 1 
    WHERE id = NEW.article_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE articles 
    SET likes_count = GREATEST(likes_count - 1, 0)
    WHERE id = OLD.article_id;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to update article comments count
CREATE OR REPLACE FUNCTION update_article_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE articles 
    SET comments_count = comments_count + 1 
    WHERE id = NEW.article_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE articles 
    SET comments_count = GREATEST(comments_count - 1, 0)
    WHERE id = OLD.article_id;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ====================================================
-- TRIGGERS
-- ====================================================

-- Drop triggers if they exist
DROP TRIGGER IF EXISTS trigger_update_article_likes_count ON article_likes;
DROP TRIGGER IF EXISTS trigger_update_article_comments_count ON article_comments;

-- Trigger for likes count
CREATE TRIGGER trigger_update_article_likes_count
AFTER INSERT OR DELETE ON article_likes
FOR EACH ROW
EXECUTE FUNCTION update_article_likes_count();

-- Trigger for comments count
CREATE TRIGGER trigger_update_article_comments_count
AFTER INSERT OR DELETE ON article_comments
FOR EACH ROW
EXECUTE FUNCTION update_article_comments_count();

-- ====================================================
-- ENABLE REAL-TIME for article interactions
-- ====================================================

DO $$ 
BEGIN
  -- Check if publication exists before trying to create it
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

-- Add tables to real-time publication
ALTER PUBLICATION supabase_realtime ADD TABLE article_likes;
ALTER PUBLICATION supabase_realtime ADD TABLE article_comments;

-- ====================================================
-- INSERT SAMPLE ARTICLES
-- ====================================================

INSERT INTO articles (title, author, author_role, category, summary, full_content, image_url, read_time, published_at, likes_count)
VALUES 
(
  'Understanding Your Newborn''s Sleep Patterns',
  'Dr. Sarah Mitchell',
  'Pediatric Sleep Consultant',
  'Sleep',
  'Learn about normal newborn sleep cycles and how to establish healthy sleep habits from day one.',
  E'# Understanding Your Newborn''s Sleep Patterns

Welcome to parenthood! If you''re reading this with one eye open at 3 AM, you''re not alone. Newborn sleep is one of the most challenging aspects of early parenthood, and understanding what''s normal can help you set realistic expectations and establish healthy sleep habits from day one.

## What is Normal Newborn Sleep?

First and foremost, it''s important to understand that newborn sleep looks vastly different from adult sleep. Newborns typically sleep 14-17 hours per day, but here''s the catch: they do it in short bursts of 2-4 hours at a time. This fragmented sleep pattern is completely normal and actually necessary for their development and survival.

### Why Do Newborns Wake So Often?

Your baby''s tiny stomach can only hold about 1-2 ounces of milk at birth. This means they need to eat every 2-3 hours, around the clock. As frustrating as it may be, these frequent wakings serve an important purpose: they ensure your baby gets the nutrition they need to grow and develop properly.

Additionally, frequent nursing helps establish your milk supply if you''re breastfeeding. Your body produces milk based on demand, so those nighttime feedings are actually signaling your body to produce more milk.

## Understanding Sleep Cycles

Newborns have fundamentally different sleep architecture than adults. Let''s break down what makes their sleep unique:

### REM vs. Non-REM Sleep

Adults spend about 20-25% of their sleep time in REM (Rapid Eye Movement) sleep, the stage associated with dreaming and memory consolidation. Newborns, however, spend approximately 50% of their sleep time in REM sleep.

Why so much REM sleep? Research suggests this active sleep state is crucial for brain development. During REM sleep, your baby''s brain is busy forming neural connections, processing new information, and developing cognitive abilities.

### Shorter Sleep Cycles

While adults typically have 90-minute sleep cycles, newborns have much shorter cycles lasting only 50-60 minutes. This means they transition between sleep stages more frequently, creating more opportunities to wake up. Understanding this helps explain why your baby might wake up just as you''ve finally fallen asleep yourself!

### The Transition Zone

Newborns are particularly vulnerable to waking during the transition between sleep cycles. This is why you might notice your baby stirring, making noises, or even briefly opening their eyes every hour or so. They''re not necessarily awake – they might just be transitioning between sleep stages.

## Creating a Sleep-Friendly Environment

While you can''t change your newborn''s biological need for frequent feeding and short sleep cycles, you can optimize their sleep environment to promote better rest:

### Room Temperature

The ideal room temperature for baby sleep is between 68-72°F (20-22°C). Babies can''t regulate their body temperature as effectively as adults, so a room that''s too warm or too cold can disrupt their sleep. Dress your baby in one more layer than you''d be comfortable wearing in the same room.

### Lighting

Darkness helps regulate your baby''s circadian rhythm and promotes the production of melatonin, the sleep hormone. During nighttime sleep, keep the room as dark as possible. Use blackout curtains if street lights or early morning sun are an issue. For middle-of-the-night diaper changes, use a dim red or amber nightlight that won''t interfere with sleep hormones.

### Sound Environment

Some babies sleep better with white noise, which can mask sudden environmental sounds that might startle them awake. White noise can also be soothing because it mimics the constant whooshing sounds they heard in the womb. If you use white noise, keep it at a safe volume (no louder than 50 decibels) and place it at least 7 feet away from the crib.

### Safe Sleep Space

The American Academy of Pediatrics recommends that babies sleep:
- On their back for every sleep
- On a firm, flat surface
- In a crib or bassinet free of blankets, pillows, bumpers, and toys
- In the same room as parents (but not in the same bed) for at least the first 6 months

## Learning Your Baby''s Sleep Cues

One of the most valuable skills you can develop as a new parent is recognizing when your baby is tired. Putting your baby down when they''re drowsy but not overtired can make the difference between an easy settling and a prolonged struggle.

### Early Sleep Cues (Subtle)
- Staring blankly or gazing off into space
- Quieting down or decreased activity
- Slower movements
- Less interested in surroundings

### Mid-Level Sleep Cues
- Yawning
- Rubbing eyes or face
- Pulling on ears
- Fussiness or whimpering

### Late Sleep Cues (Overtired)
- Crying intensely
- Arching back
- Frantic movements
- Difficulty settling

The key is to catch those early to mid-level cues. Once your baby reaches the overtired stage, their body releases cortisol (a stress hormone) which actually makes it harder for them to fall asleep and stay asleep.

## Common Sleep Challenges and Solutions

### Day-Night Confusion

Many newborns seem to have their days and nights mixed up, sleeping long stretches during the day and staying awake for extended periods at night. This happens because they haven''t yet developed a circadian rhythm.

**Solutions:**
- During the day, keep things bright, active, and stimulating
- Don''t try to keep the house completely quiet during daytime sleep
- At night, keep lights dim, interactions minimal and boring
- Expose your baby to natural daylight during the day
- Limit individual daytime sleep sessions to 2-3 hours by gently waking your baby

It typically takes 6-8 weeks for babies to begin developing a regular circadian rhythm, so be patient with this process.

### Frequent Night Wakings

While some night waking is normal and necessary, excessive wakings can be exhausting.

**Possible causes:**
- Hunger (most common in first 3 months)
- Discomfort (wet diaper, too hot/cold)
- Gas or digestive issues
- Need for comfort or reassurance
- Sleep environment issues
- Growth spurts or developmental leaps

**Solutions:**
- Ensure adequate daytime feeding
- Keep nighttime interactions calm and boring
- Consider dream feeding before you go to bed
- Make sure baby is comfortable (temperature, diaper, clothing)
- Use swaddling if baby isn''t rolling yet
- Try gentle patting or shushing before picking up

### Startle Reflex (Moro Reflex)

Newborns have a startle reflex that can wake them up. They might throw their arms out suddenly, which can interrupt their sleep.

**Solutions:**
- Swaddling can help contain the startle reflex
- Place baby down when they''re in a deeper sleep stage
- Transition slowly from your arms to the sleep surface
- Keep one hand on baby for a few moments after laying them down

### Sleep Regression Around 4 Months

Just when you think you''ve figured things out, many babies experience a sleep regression around 4 months. This coincides with a permanent change in their sleep architecture as they develop more mature sleep patterns.

**What happens:**
- Sleep cycles mature and lengthen
- Baby spends less time in REM sleep
- More frequent night wakings may occur
- Longer stretches of daytime wakefulness

This isn''t actually a regression – it''s progression! Your baby''s sleep is maturing. This phase typically lasts 2-6 weeks.

## Safe Sleep Practices: What Every Parent Should Know

Sudden Infant Death Syndrome (SIDS) is every parent''s fear, but following safe sleep guidelines significantly reduces the risk:

### The ABCs of Safe Sleep
- **A**lone: Baby sleeps alone in their own sleep space
- **B**ack: Always place baby on their back to sleep
- **C**rib: Use a safety-approved crib, bassinet, or play yard

### Additional Safety Measures
- Use a firm mattress with a fitted sheet
- Keep the crib bare – no blankets, pillows, bumpers, or stuffed animals
- Don''t let baby get too hot (overheating increases SIDS risk)
- Offer a pacifier at sleep time (associated with reduced SIDS risk)
- Keep baby''s face and head uncovered during sleep
- Don''t smoke around your baby or allow smoking in your home
- Consider room-sharing (not bed-sharing) for at least 6 months

## When to Call Your Pediatrician

While most newborn sleep patterns are normal, contact your doctor if:
- Your baby seems excessively sleepy or is very hard to wake for feedings
- Your baby isn''t waking for feeds at all
- You notice pauses in breathing lasting more than 10 seconds
- Your baby''s skin color changes during sleep (blue or gray)
- Your baby shows signs of illness alongside sleep changes
- You''re concerned about your baby''s sleep for any reason

## Self-Care for Sleep-Deprived Parents

Taking care of yourself isn''t selfish – it''s necessary. Here''s how to cope with sleep deprivation:

### Survival Strategies
- Sleep when the baby sleeps (really, let the dishes wait)
- Take shifts with your partner if possible
- Accept help from family and friends
- Lower your expectations for housework
- Stay hydrated and eat nutritious foods
- Get outside for fresh air and sunlight when possible
- Connect with other new parents (knowing you''re not alone helps)

### When to Seek Help
If you''re experiencing signs of postpartum depression or severe sleep deprivation (hallucinations, extreme mood swings, inability to function), reach out to your healthcare provider immediately.

## The Light at the End of the Tunnel

I know it might not feel like it at 3 AM, but this phase is temporary. Most babies begin sleeping for longer stretches at night between 3-6 months old. Some take a bit longer, and that''s okay too.

Every baby is different. Some are naturally good sleepers, while others need more help learning to sleep well. Don''t compare your baby to others – focus on progress, not perfection.

## Final Thoughts

Newborn sleep is messy, unpredictable, and exhausting. But it''s also temporary. You''re not doing anything wrong if your baby wakes frequently. You''re not spoiling your baby by responding to their needs. You''re doing exactly what you should be doing: meeting your baby''s needs and helping them feel safe and secure.

Be patient with yourself and your baby. Celebrate small victories, like when your baby sleeps for one longer stretch at night. Trust your instincts. And remember: you''re doing an amazing job, even when it doesn''t feel like it.

Sweet dreams!

---

*This article is for informational purposes only and does not replace medical advice. Always consult with your pediatrician about your baby''s individual needs.*',
  'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400',
  '12 min read',
  '2025-10-20 10:00:00',
  234
),
(
  'Breastfeeding Tips for First-Time Moms',
  'Emily Johnson, IBCLC',
  'Certified Lactation Consultant',
  'Feeding',
  'Expert advice on latching, positioning, and common breastfeeding challenges with practical solutions.',
  E'# Breastfeeding Tips for First-Time Moms: Your Complete Guide

Congratulations on your new baby! If you''ve decided to breastfeed, you''re about to embark on an incredible journey. While breastfeeding is natural, it doesn''t always come naturally – and that''s completely okay. As a certified lactation consultant who has helped thousands of mothers, I want you to know that most breastfeeding challenges can be overcome with the right information, support, and patience.

## The First Hour: Getting Off to a Good Start

The first hour after birth is often called the "golden hour" for breastfeeding. Here''s what you need to know:

### Skin-to-Skin Contact is Magic

Immediately after birth, if possible, your baby should be placed skin-to-skin on your chest. This simple act:
- Helps regulate baby''s temperature, heart rate, and breathing
- Stabilizes blood sugar levels
- Promotes bonding through the release of oxytocin
- Triggers natural breastfeeding instincts
- Colonizes baby''s skin with your beneficial bacteria

### The Breast Crawl

When placed on your chest, many babies will actually crawl toward the breast on their own! This instinctive behavior is fascinating to watch. Your baby will use their sense of smell to locate your nipple (which smells similar to amniotic fluid).

Don''t worry if your baby doesn''t latch immediately. Some babies nurse right away, others need time to wake up and become alert. Both are normal. The important thing is that you have uninterrupted time together to let nature take its course.

## Understanding Proper Latch: The Foundation of Successful Breastfeeding

A good latch is absolutely crucial. Most breastfeeding problems – including pain, nipple damage, and low milk supply – stem from a poor latch. Here''s what you need to know:

### What is a "Latch"?

Latching is how your baby attaches to your breast. A proper latch means your baby has a large mouthful of breast tissue, not just your nipple.

### Signs of a Good Latch
- Baby''s mouth is wide open (like a yawn)
- Both lips are flanged outward (you can see the "fish lips")
- More of the areola is visible above baby''s top lip than below the bottom lip
- Baby''s chin is pressed into your breast
- You don''t feel pain (though you might feel a strong pulling sensation initially)
- You can hear swallowing sounds
- Baby''s cheeks remain rounded during sucking (not dimpled or sucked in)

### How to Achieve a Good Latch

1. **Position yourself comfortably** - Use pillows to support your back, arms, and baby
2. **Hold your baby close** - Baby should face your breast without having to turn their head
3. **Line up nipple to nose** - This encourages baby to tilt their head back and open wide
4. **Wait for wide mouth** - Tickle baby''s lips with your nipple until they open really wide
5. **Bring baby to breast quickly** - Don''t lean forward or push your breast to baby
6. **Aim nipple toward roof of mouth** - This helps get the nipple far back
7. **Check the latch** - Look for the signs listed above

### If It Hurts, Something is Wrong

Many mothers are told that breastfeeding pain is normal. While you might feel some tenderness in the first few days as your nipples adjust, ongoing pain is NOT normal and indicates a problem – usually latch-related.

If breastfeeding hurts:
- Break the seal by sliding your finger into the corner of baby''s mouth
- Remove baby from breast
- Try latching again

Don''t suffer through painful feeds – this can lead to nipple damage, which makes feeding even more painful.

## Breastfeeding Positions: Finding What Works for You

There''s no single "right" way to breastfeed. Different positions work better for different mothers and babies. Here are the most common positions:

### Cradle Hold (Traditional Position)

**How to do it:**
- Baby lies across your body
- Baby''s head rests in the crook of your arm on the same side as the breast you''re using
- Your forearm supports baby''s back
- Your hand supports baby''s bottom

**Best for:** 
- Once you''ve mastered breastfeeding
- Older babies with good head control

**Not ideal for:**
- The very first attempts at breastfeeding
- Newborns who need more head support

### Cross-Cradle Hold (Modified Cradle)

**How to do it:**
- Similar to cradle, but you use the opposite arm
- Hold baby''s head with your hand (not in the crook of your elbow)
- Your other hand supports your breast

**Best for:**
- Newborns
- Learning to breastfeed
- Babies who need help latching
- Premature babies

**Why it''s helpful:**
- Gives you more control over baby''s head positioning
- Allows you to guide the latch more precisely

### Football Hold (Clutch Hold)

**How to do it:**
- Tuck baby under your arm on the same side as the breast you''re using
- Baby lies along your side, facing you
- Support baby''s head with your hand
- Baby''s feet point toward your back

**Best for:**
- After cesarean section (keeps baby away from incision)
- Mothers with large breasts
- Twins (you can feed one on each side)
- Babies who struggle with forceful let-down
- Mothers with flat or inverted nipples

### Side-Lying Position

**How to do it:**
- Lie on your side with baby facing you
- Baby''s mouth should be level with your nipple
- You can roll a small towel and place it behind baby''s back for support
- Place a pillow behind your back for comfort

**Best for:**
- Night feeds (you can rest while feeding)
- Recovery from cesarean section
- Mothers who need to rest
- Cluster feeding sessions

**Safety note:** Don''t fall asleep while breastfeeding in bed unless you''ve created a safe sleep environment (firm mattress, no pillows near baby, no blankets that could cover baby).

### Laid-Back Breastfeeding (Biological Nurturing)

**How to do it:**
- Recline comfortably (not flat, but at about 45 degrees)
- Place baby tummy-down on your chest
- Let baby find the breast and self-latch

**Best for:**
- Mothers with forceful let-down
- Babies who struggle to latch
- Relaxed, enjoyable feeding sessions
- Helping activate baby''s feeding reflexes

## Common Breastfeeding Challenges and Solutions

### Challenge #1: Sore or Cracked Nipples

**Causes:**
- Poor latch (most common)
- Tongue tie or lip tie
- Using a breast pump incorrectly
- Thrush (yeast infection)
- Contact dermatitis from breast pads or laundry detergent

**Solutions:**
- Fix the latch (this is priority #1)
- Express a little milk and rub it on your nipples after feeding (it''s healing!)
- Use purified lanolin cream
- Try different feeding positions
- Let nipples air dry after feeding
- If pain persists beyond a few days, see a lactation consultant
- Get baby checked for tongue tie
- Ensure breast pump flanges fit correctly

### Challenge #2: Engorgement

Engorgement typically happens when your milk "comes in" around day 3-5. Your breasts may become very full, hard, hot, and painful.

**Solutions:**
- Nurse frequently (every 1-2 hours)
- Use warm compresses or take a warm shower before feeding to help milk flow
- Gently massage breasts while nursing
- Hand express or pump just enough to soften the areola if baby can''t latch
- Use cold compresses between feeds to reduce swelling
- Try reverse pressure softening (gently push back areola tissue) before latching
- Take anti-inflammatory medication if recommended by your doctor
- Wear a supportive (not tight) bra

**Important:** Engorgement usually resolves within 24-48 hours. If it lasts longer or you develop a fever, call your healthcare provider.

### Challenge #3: Low Milk Supply (Perceived or Real)

Many mothers worry about milk supply, but most produce plenty of milk. However, true low supply can occur. Let''s differentiate:

**Signs Baby is Getting Enough Milk:**
- 6-8 wet diapers per 24 hours (after day 5)
- Regular bowel movements (frequency varies)
- Gaining weight appropriately (4-7 ounces per week after first week)
- Seems satisfied after feeds
- You can hear swallowing during feeds
- Reaches developmental milestones

**Signs of Possible Low Supply:**
- Baby isn''t gaining weight appropriately
- Fewer than 6 wet diapers per day (after day 5)
- Dark, concentrated urine
- Dry mouth or lips
- Baby seems constantly hungry and unsatisfied
- You never feel full or experience let-down

**How to Increase Milk Supply:**

1. **Nurse frequently** - Aim for 8-12 feeding sessions in 24 hours
2. **Ensure effective milk removal** - Good latch is essential
3. **Offer both breasts** at each feeding
4. **Pump after nursing** if baby doesn''t fully empty breasts
5. **Power pumping** - Pump for 20 minutes, rest 10 minutes, pump 10 minutes, rest 10 minutes, pump 10 minutes (once daily)
6. **Skin-to-skin contact** - This stimulates milk-producing hormones
7. **Stay hydrated and well-nourished**
8. **Get adequate rest** (easier said than done, I know!)
9. **Limit pacifier use** in the early weeks
10. **Avoid unnecessary formula supplements** unless medically indicated

**Foods and herbs** that may help (limited scientific evidence, but anecdotally helpful):
- Oats
- Fenugreek (consult healthcare provider first)
- Blessed thistle
- Fennel
- Brewer''s yeast

### Challenge #4: Overactive Let-Down or Oversupply

While low supply gets a lot of attention, oversupply can also be challenging.

**Signs of Oversupply:**
- Baby chokes or coughs during feeding
- Baby gulps rapidly and may pull off frequently
- Excessive spitting up
- Gassiness and fussiness
- Green, frothy poops
- Baby gains weight very rapidly
- You leak excessively between feeds

**Solutions:**
- Feed on one breast per feeding session
- Try laid-back positioning to slow milk flow
- Remove baby when you feel let-down, catch the spray in a towel, then relatch
- Try "block feeding" (nurse from one breast for set time period)
- Hand express a little before latching to reduce forceful let-down

### Challenge #5: Mastitis

Mastitis is an infection of the breast tissue that causes pain, swelling, warmth, and redness.

**Symptoms:**
- Flu-like symptoms (fever, chills, body aches)
- Tender, red, warm area on breast (often wedge-shaped)
- Pain during nursing
- Fatigue

**What to do:**
- Call your doctor IMMEDIATELY - you likely need antibiotics
- Continue breastfeeding (it won''t harm baby and helps clear the infection)
- Rest as much as possible
- Apply warm compresses
- Massage the affected area
- Ensure baby is draining breast effectively
- Stay hydrated

**Prevention:**
- Avoid tight bras or clothes
- Change positions regularly to drain all areas of breast
- Don''t skip or delay feeds
- Treat milk blebs or clogged ducts quickly
- Get enough rest (I know, easier said than done!)

### Challenge #6: Tongue Tie or Lip Tie

Tongue tie (ankyloglossia) is when the tissue connecting the tongue to the floor of the mouth is too short or tight, restricting tongue movement. Lip tie is similar, involving the tissue connecting the upper lip to the gum.

**Signs:**
- Painful nursing despite good positioning
- Poor latch
- Clicking sounds during nursing
- Slow weight gain
- Baby tires easily while feeding
- Nipple damage
- Low milk supply (baby can''t effectively remove milk)

**Solution:**
- See a lactation consultant for evaluation
- May require a simple procedure (frenotomy) to release the tie
- Work with a pediatric dentist or ENT specialist who specializes in ties

## Nutrition for Nursing Mothers

You''re literally making food with your body – that requires energy and nutrients!

### Caloric Needs

You need approximately 300-500 extra calories per day while breastfeeding. Focus on nutrient-dense foods rather than empty calories.

### Essential Nutrients

**Protein:** 65-75 grams daily
- Lean meats, fish, eggs, dairy, legumes, nuts

**Calcium:** 1000 mg daily
- Dairy products, leafy greens, fortified foods

**Iron:** 9-10 mg daily
- Red meat, poultry, fish, legumes, fortified cereals

**Omega-3 Fatty Acids:**
- Salmon, sardines, walnuts, flax seeds
- Important for baby''s brain development

**Vitamin D:** Consider supplementing (discuss with doctor)

**Vitamin B12:** Especially important for vegetarian/vegan mothers

### Hydration

Drink when you''re thirsty. You don''t need to force fluids, but keep water nearby during nursing sessions. A good rule of thumb: drink a glass of water each time you breastfeed.

### Foods to Limit or Avoid

**Caffeine:** Limit to 300mg per day (about 2-3 cups of coffee). Caffeine passes into breast milk and may make baby fussy or wakeful.

**Alcohol:** Occasional drinking is okay if you plan carefully:
- Wait 2-3 hours per drink before nursing
- "Pump and dump" is unnecessary (alcohol leaves breast milk as it leaves your bloodstream)
- Consider pumping before drinking if you want to avoid timing concerns

**Fish High in Mercury:**
- Avoid shark, swordfish, king mackerel, tilefish
- Limit albacore tuna to 6 ounces per week
- Enjoy salmon, sardines, and other low-mercury fish

**Potentially Allergenic Foods:**
- Don''t avoid unless baby shows signs of sensitivity
- Common culprits if baby is sensitive: dairy, soy, wheat, eggs, nuts
- Keep a food diary if you suspect sensitivities

## When to Seek Professional Help

Contact a lactation consultant if:
- Breastfeeding is painful beyond the first few days
- Baby isn''t gaining weight appropriately
- You suspect tongue or lip tie
- You have concerns about milk supply
- Baby seems constantly unsatisfied
- You experience recurrent clogged ducts or mastitis
- You''re considering weaning but want to continue
- You just need support and reassurance!

## The Most Important Thing to Remember

Fed is best. Whether you breastfeed exclusively, combine breast and formula, exclusively pump, or choose formula feeding, you are doing an amazing job nourishing your baby. Breastfeeding challenges don''t mean you''re failing – they mean you might need some support, which is completely normal and okay to ask for.

Be kind to yourself. You''re learning, and so is your baby. Every breastfeeding journey is unique. Trust yourself, trust your baby, and don''t be afraid to ask for help when you need it.

You''ve got this, mama!

---

*Emily Johnson, IBCLC, has been helping families with breastfeeding for over 15 years. This article is for educational purposes and doesn''t replace personalized medical or lactation advice. Always consult with your healthcare provider about your specific situation.*',
  'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=400',
  '15 min read',
  '2025-10-18 09:00:00',
  456
);

-- ====================================================
-- DONE! Articles system ready
-- ====================================================
