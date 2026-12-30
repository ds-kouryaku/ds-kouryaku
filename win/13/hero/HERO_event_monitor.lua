-- HERO event monitor for Cheat Engine Lua Engine.
-- Read-only: no changes to game memory or executable.
-- Open hero.exe in Cheat Engine before executing this script.
-- Stop with: HERO_stop()
local points = {0,1,1,2,2,2,4,5,3,3,1,2,3,1,1,1,1,1,1,3,1,1,2,1,1,1,1,1,2,3,1,1,2,1,1,1,1,1,2,2,4,1,2,1,2,2,1,3,2,2,1,1,1,1,3,2,1,1,1,1,1,1,1,2,3,1,1,1,1,2,1,1,1,3,4,1,1,1,3,2,1,5,1,2,1,1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,2}
if HERO_stop then HERO_stop() end
local base = getAddressSafe("hero.exe")
if not base then error("Open hero.exe in Cheat Engine first.") end
local function u32(x) return x % 4294967296 end
local function snapshot()
  local a = {}
  for i=0,3 do
    local v=readInteger(base+0x44C70+4*i)
    if v==nil then return nil end
    a[i+1]=u32(v)
  end
  local total=readInteger(base+0x783B4)
  local count=readInteger(base+0x783D8)
  if total==nil or count==nil then return nil end
  return {words=a,total=total,count=count}
end
local function has(s,n)
  return math.floor(s.words[math.floor(n/32)+1]/2^(n%32))%2==1
end
local function summary(s)
  local missing,found,score={},0,0
  for n=1,100 do
    if has(s,n) then found=found+1; score=score+points[n+1]
    else missing[#missing+1]=tostring(n) end
  end
  print(string.format("Found: %d/100 | Event points: %d/160 | Game total: %d | Game count: %d",found,score,s.total,s.count))
  print("Missing: "..table.concat(missing,", "))
  if found~=s.count then print("Note: bit count differs from game count (transient state, reset, or other cause).") end
end
local prev=snapshot()
if not prev then error("Cannot read game memory.") end
summary(prev)
local timer=createTimer(nil,false)
timer.Interval=200
timer.OnTimer=function()
  local ok,s=pcall(snapshot)
  if not ok or not s then timer.Enabled=false; print("HERO monitor: read failed; stopped."); return end
  local changed=false
  local reset=false
  for n=1,100 do if has(prev,n) and not has(s,n) then reset=true; break end end
  if reset then print("Event flags cleared or changed: baseline reset."); changed=true
  else
    for n=1,100 do
      if has(s,n) and not has(prev,n) then
        print(string.format("[%s] NEW event %d (+%d)",os.date("%H:%M:%S"),n,points[n+1])); changed=true
      end
    end
  end
  if changed or s.total~=prev.total or s.count~=prev.count then summary(s) end
  prev=s
end
function HERO_stop()
  if timer then timer.Enabled=false; timer.destroy(); timer=nil end
end
function HERO_status()
  local s=snapshot(); if s then summary(s) end
end
timer.Enabled=true
print("HERO monitor started. HERO_status() / HERO_stop()")
