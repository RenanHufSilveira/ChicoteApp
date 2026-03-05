import { useState, useEffect } from 'react'
import './PoAlert.css'

export default function PoAlert({ visible, onDone }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (visible) {
      setShow(true)
      const timer = setTimeout(() => {
        setShow(false)
        if (onDone) onDone()
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [visible, onDone])

  if (!show) return null

  return (
    <div className="po-alert-overlay">
      <div className="po-alert-box">
        <div className="po-eye">
          <div className="po-eye-ball">
            <div className="po-eye-iris" />
            <div className="po-eye-pupil" />
          </div>
          <div className="po-eye-lid" />
        </div>
        <p className="po-alert-text">O PO está observando</p>
      </div>
    </div>
  )
}
