import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// 換頁時回到頂端；網址帶錨點時捲到該區塊；上一頁／下一頁交給瀏覽器還原位置
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, hash, navigationType])
  return null
}
