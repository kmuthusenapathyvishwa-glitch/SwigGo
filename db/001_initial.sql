-- PostgreSQL. Money is integer paise. Times are minute-of-day in Asia/Kolkata.
CREATE TABLE users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text UNIQUE NOT NULL, password_hash text NOT NULL,
 email_verified boolean NOT NULL DEFAULT false, role text NOT NULL DEFAULT 'student' CHECK(role IN ('student','admin')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE profiles (
 user_id uuid PRIMARY KEY REFERENCES users ON DELETE CASCADE, name text NOT NULL, college text NOT NULL,
 campus text NOT NULL, language text NOT NULL DEFAULT 'en' CHECK(language IN ('en','hi','kn','ta','te','ml','bn','mr')),
 vegetarian boolean NOT NULL DEFAULT false, pickup_point text NOT NULL DEFAULT 'Main Gate',
 daily_budget_paise int NOT NULL DEFAULT 15000 CHECK(daily_budget_paise BETWEEN 0 AND 1000000),
 weekly_budget_paise int NOT NULL DEFAULT 100000 CHECK(weekly_budget_paise BETWEEN 0 AND 7000000),
 notifications boolean NOT NULL DEFAULT true, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE sessions(token_hash text PRIMARY KEY,user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,expires_at timestamptz NOT NULL);
CREATE INDEX sessions_user_idx ON sessions(user_id);
CREATE TABLE account_tokens(token_hash text PRIMARY KEY,user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE, purpose text NOT NULL CHECK(purpose IN ('verify','reset')),expires_at timestamptz NOT NULL);
CREATE TABLE class_periods(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,day int NOT NULL CHECK(day BETWEEN 1 AND 7),name text NOT NULL,start_min int NOT NULL,end_min int NOT NULL,CHECK(start_min>=0 AND end_min<=1440 AND start_min<end_min));
CREATE TABLE break_slots(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,day int NOT NULL CHECK(day BETWEEN 1 AND 7),name text NOT NULL,start_min int NOT NULL,end_min int NOT NULL,CHECK(start_min>=0 AND end_min<=1440 AND start_min<end_min));
CREATE INDEX classes_owner_idx ON class_periods(user_id,day);
CREATE INDEX breaks_owner_idx ON break_slots(user_id,day);
CREATE TABLE restaurants(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL UNIQUE,available boolean NOT NULL DEFAULT true);
CREATE TABLE food_items(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),restaurant_id uuid NOT NULL REFERENCES restaurants,slug text UNIQUE NOT NULL,name text NOT NULL,
 description text NOT NULL,price_paise int NOT NULL CHECK(price_paise>0),prep_minutes int NOT NULL CHECK(prep_minutes>0),
 wait_minutes int NOT NULL CHECK(wait_minutes>=0),vegetarian boolean NOT NULL,available boolean NOT NULL DEFAULT true
);
CREATE TABLE drops(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),creator_id uuid REFERENCES users ON DELETE SET NULL,food_id uuid NOT NULL REFERENCES food_items,
 campus text NOT NULL,pickup_point text NOT NULL,pickup_at timestamptz NOT NULL,closes_at timestamptz NOT NULL,
 capacity int NOT NULL CHECK(capacity BETWEEN 2 AND 100),status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','locked','cancelled','completed')),
 CHECK(closes_at<pickup_at),created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX drops_search_idx ON drops(campus,status,pickup_at);
CREATE TABLE drop_members(drop_id uuid REFERENCES drops ON DELETE CASCADE,user_id uuid REFERENCES users ON DELETE CASCADE,joined_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(drop_id,user_id));
CREATE TABLE orders(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,food_id uuid NOT NULL REFERENCES food_items,
 drop_id uuid REFERENCES drops,quantity int NOT NULL CHECK(quantity BETWEEN 1 AND 10),unit_price_paise int NOT NULL CHECK(unit_price_paise>0),
 fee_paise int NOT NULL CHECK(fee_paise>=0),total_paise int NOT NULL CHECK(total_paise=unit_price_paise*quantity+fee_paise),
 pickup_point text NOT NULL,status text NOT NULL DEFAULT 'payment_pending' CHECK(status IN ('payment_pending','confirmed','payment_failed','preparing','ready','completed','cancelled','refunded')),
 created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX one_drop_order_per_user ON orders(user_id,drop_id) WHERE drop_id IS NOT NULL AND status NOT IN ('cancelled','payment_failed','refunded');
CREATE INDEX order_owner_idx ON orders(user_id,created_at DESC);
CREATE TABLE payments(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),order_id uuid UNIQUE NOT NULL REFERENCES orders ON DELETE CASCADE,amount_paise int NOT NULL CHECK(amount_paise>0),provider text NOT NULL DEFAULT 'sandbox',status text NOT NULL CHECK(status IN ('succeeded','failed','refunded')),created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,message text NOT NULL,read_at timestamptz,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX notification_owner_idx ON notifications(user_id,created_at DESC);
CREATE TABLE reviews(order_id uuid PRIMARY KEY REFERENCES orders ON DELETE CASCADE,rating int NOT NULL CHECK(rating BETWEEN 1 AND 5),body text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE audit_events(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,actor_id uuid REFERENCES users ON DELETE SET NULL,action text NOT NULL,entity_id uuid,created_at timestamptz NOT NULL DEFAULT now());
INSERT INTO restaurants(name) VALUES ('Campus Kitchen'),('South Side Kitchen'),('Spice Route'),('Brew & Bite'),('Pasta Corner');
INSERT INTO food_items(restaurant_id,slug,name,description,price_paise,prep_minutes,wait_minutes,vegetarian)
SELECT r.id,x.slug,x.name,x.description,x.price,x.prep,x.wait,x.veg FROM (VALUES
('Campus Kitchen','paneer','Paneer Tikka Bowl','Rice, paneer and vegetables',11900,12,5,true),
('Spice Route','biryani','Chicken Biryani','Spiced rice and chicken',13900,15,5,false),
('South Side Kitchen','dosa','Masala Dosa Combo','Dosa with chutney and sambar',8900,10,5,true),
('Pasta Corner','pasta','Garden Veg Pasta','Pasta with vegetables',12900,15,5,true),
('Brew & Bite','sandwich','Grilled Sandwich & Coffee','Sandwich and coffee',9900,8,4,true),
('South Side Kitchen','idli','Idli Vada Snack Box','Idli, vada and chutney',6900,6,4,true),
('Campus Kitchen','paneer-rice','Paneer Rice Bowl','Paneer and rice',10900,10,5,true),
('Spice Route','biryani-combo','Chicken Biryani Bowl','Chicken and rice',12900,12,5,false),
('Pasta Corner','pasta-lunch','Veggie Pasta Bowl','Pasta lunch bowl',11500,12,5,true),
('South Side Kitchen','dosa-evening','Evening Dosa Combo','Crisp dosa combo',7900,8,4,true)
) AS x(restaurant,slug,name,description,price,prep,wait,veg) JOIN restaurants r ON r.name=x.restaurant;
