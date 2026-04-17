# تقسيم (Taqseem) - PRD

## Original Problem Statement
اريد بناء تطبيق يشبه تطبيق splid. ارفقت لك تصميم اولي للواجهات.

## Architecture
- **Frontend**: React 19 + Tailwind CSS + Shadcn UI
- **Backend**: FastAPI + MongoDB (Motor async)
- **AI**: Gemini 3 Flash (via emergentintegrations) for receipt scanning
- **Auth**: JWT + OTP verification

## User Personas
1. **أحمد** - مستخدم يشارك المصاريف مع أصدقائه في السكن المشترك
2. **سارة** - مستخدمة تنظم مصاريف الرحلات مع العائلة
3. **محمد** - مستخدم يتتبع الديون بين الزملاء

## Core Requirements
- Arabic RTL interface (Tajawal font)
- Group-based expense splitting
- Multiple split methods (equal, custom)
- Receipt scanning with AI
- Financial summary dashboard
- OTP phone verification

## What's Been Implemented (April 2026)
- ✅ Splash Screen with brand gradient
- ✅ Onboarding (3 steps)
- ✅ User Registration + Login (JWT)
- ✅ OTP phone verification
- ✅ Home Dashboard (financial summary, quick actions, groups, recent expenses)
- ✅ Create Group (with icon & currency selection)
- ✅ Group Details (member balances, expense feed)
- ✅ Add Expense (with split type selection)
- ✅ Receipt Scanning (Gemini 3 Flash AI)
- ✅ Account page with logout
- ✅ Reports page (placeholder)
- ✅ Bottom navigation
- ✅ RTL Arabic support throughout
- ✅ Add member to group API
- ✅ User search API

## Test Results
- Backend: 100% (17/17 tests passed)
- Frontend: 100% (all flows working)

## Prioritized Backlog

### P0 (Critical)
- None remaining

### P1 (High)
- Invite members to group via link/email
- Settlement flow (record payment between members)
- Push notifications for new expenses

### P2 (Medium)
- Reports page with charts (spending breakdown)
- Edit/Delete expenses
- Group chat
- Export data as PDF

### P3 (Low)
- Dark mode
- Multi-language support
- Budget limits per group
- Recurring expenses

## Next Tasks
1. Settlement flow implementation
2. Add member by link/QR code
3. Reports with charts (Recharts)
4. Expense editing/deletion
