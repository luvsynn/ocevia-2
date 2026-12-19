-- ServerScriptService only. Configure the group and a domain-restricted secret.
local Http = game:GetService("HttpService")
local Chat = game:GetService("TextChatService")
local Players = game:GetService("Players")
local group = "REPLACE_WITH_GROUP_ID"
local endpoint = "https://ocevia.cc/api/ocean"
local key = Http:GetSecret("OCEVIA_RANK_KEY"):AddPrefix("Game ")
local command = Instance.new("TextChatCommand")
command.PrimaryAlias = "/rank"
local recent = {}
Players.PlayerRemoving:Connect(function(player)
 recent[player.UserId] = nil
end)
command.Triggered:Connect(function(source, text)
 local player = Players:GetPlayerByUserId(source.UserId)
 if not player then return end
 local user, rank = string.match(text, "^/rank%s+(%d+)%s+(%d+)%s*$")
 if not user or not rank then return end
 if recent[player.UserId] and os.clock()-recent[player.UserId] < 5 then return end
 recent[player.UserId] = os.clock()
 local ok, result = pcall(function()
  return Http:RequestAsync({
   Url=endpoint,Method="POST",Headers={["Content-Type"]="application/json",Authorization=key},
   Body=Http:JSONEncode({group=group,actor=tostring(player.UserId),user=user,rank=tonumber(rank),action="rank"})
  })
 end)
 local message = "Rank change not confirmed. Check Ocevia."
 if ok and result.Success then message = "Rank updated." end
 local gui = Instance.new("ScreenGui")
 gui.Name = "OceviaResult"
 local label = Instance.new("TextLabel")
 label.Size = UDim2.fromOffset(330,46)
 label.Position = UDim2.new(0.5,-165,0,20)
 label.BackgroundColor3 = Color3.fromRGB(13,23,41)
 label.TextColor3 = Color3.fromRGB(133,218,255)
 label.Text = message
 label.Parent = gui
 gui.Parent = player:FindFirstChildOfClass("PlayerGui")
 game:GetService("Debris"):AddItem(gui,5)
end)
command.Parent = Chat
