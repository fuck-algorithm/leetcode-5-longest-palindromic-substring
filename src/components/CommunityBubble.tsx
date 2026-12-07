export function CommunityBubble() {
  return (
    <aside className="community-bubble" aria-label="加入算法交流群">
      <button type="button" aria-label="查看交流群二维码">交流群</button>
      <div className="community-popover">
        <img src={`${import.meta.env.BASE_URL}assets/qrcode-community.png`} alt="LeetCode Hot 100 微信群二维码" />
        <span>扫码发送 leetcode 加入</span>
      </div>
    </aside>
  );
}
