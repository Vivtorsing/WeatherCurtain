import React, { useRef, useEffect } from 'react'
import styles from './InteriorScene.module.css'

export default function InteriorScene({ openProgress = 0, children }) {
  //window pane clip
  const windowOpenY = `${openProgress * 105}%`
  //curtains move out
  const leftCurtainX = `${-openProgress * 52}%`
  const rightCurtainX = `${openProgress * 52}%`
  //fade interior as we go outside
  const interiorOpacity = Math.max(0, 1 - openProgress * 2)
  //window frame brightness
  const windowGlow = openProgress * 0.6

  return (
    <div className={styles.room}>
      {/*room walls and floor*/}
      <div className={styles.wall}>
        {/*ceiling shadow*/}
        <div className={styles.ceiling} />

        {/*wall texture*/}
        <div className={styles.wallpaper} style={{ opacity: interiorOpacity * 0.6 + 0.4 }} />

        {/*floor*/}
        <div className={styles.floor} />

        {/*baseboard*/}
        <div className={styles.baseboard} style={{ opacity: interiorOpacity }} />

        {/*side shadows*/}
        <div className={styles.shadowLeft} style={{ opacity: interiorOpacity }} />
        <div className={styles.shadowRight} style={{ opacity: interiorOpacity }} />
      </div>

      {/*window*/}
      <div className={styles.windowUnit}>
        {/*outer window*/}
        <div
          className={styles.windowOuter}
          style={{
            boxShadow: `0 0 ${40 + openProgress * 80}px ${openProgress * 30}px rgba(150, 200, 255, ${windowGlow * 0.3}),
                        inset 0 0 20px rgba(0,0,0,0.5)`,
          }}
        >
          {/*inside window frame*/}
          <div className={styles.windowFrame}>
            {/*window sill top*/}
            <div className={styles.windowTop} />
            {/*window sill sides*/}
            <div className={styles.windowSideLeft} />
            <div className={styles.windowSideRight} />

            {/*window glass*/}
            <div className={styles.windowGlass}>
              <div
                className={styles.windowReveal}
                style={{ clipPath: `inset(${Math.max(0, 100 - openProgress * 108)}% 0 0 0)` }}
              >
                {children}
              </div>

              {/*glass overlay*/}
              <div
                className={styles.glassOverlay}
                style={{ opacity: Math.max(0, 1 - openProgress * 3) }}
              >
                <div className={styles.frostPattern} />
                <div className={styles.glassReflection} />
              </div>

              {/*window panes*/}
              <div
                className={styles.windowBars}
                style={{ opacity: Math.max(0, 1 - openProgress * 4) }}
              >
                <div className={styles.barHorizontal} />
                <div className={styles.barVertical} />
              </div>
            </div>

            {/*window sill bottom*/}
            <div className={styles.windowLedge}>
              <div className={styles.ledgeSurface} />
              <div className={styles.ledgeFront} />
              {/*item on ledge*/}
              <div className={styles.ledgeItems} style={{ opacity: interiorOpacity }}>
                <div className={styles.plantPot}>
                  <div className={styles.plantBody} />
                  <div className={styles.plantPotBase} />
                </div>
                <div className={styles.candleHolder}>
                  <div className={styles.candle} />
                  <div className={styles.candleFlame} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/*curtains*/}
        <div className={styles.curtains}>
          <div
            className={styles.curtainLeft}
            style={{ transform: `translateX(${leftCurtainX})` }}
          >
            <div className={styles.curtainFold} />
            <div className={styles.curtainFold} />
            <div className={styles.curtainFold} />
          </div>
          <div
            className={styles.curtainRight}
            style={{ transform: `translateX(${rightCurtainX})` }}
          >
            <div className={styles.curtainFold} />
            <div className={styles.curtainFold} />
            <div className={styles.curtainFold} />
          </div>
          {/*curtain rod*/}
          <div className={styles.curtainRod} style={{ opacity: interiorOpacity * 0.8 + 0.2 }} />
        </div>
      </div>

      {/*interior ambient lights*/}
      <div className={styles.lampGlow} style={{ opacity: interiorOpacity }} />
    </div>
  )
}