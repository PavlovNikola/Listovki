import './index.css'

type IndexProps = {
  onStart: () => void
}

function Index({ onStart }: IndexProps) {
  return (
    <main className="home-page">
      <nav className="navbar home-nav">
        <div className="container home-nav-inner">
          <a className="brand-mark" href="/" aria-label="Листовки — начало">
            <span className="brand-icon" aria-hidden="true">Л</span>
            <span>листовки<span className="brand-period">.</span></span>
          </a>
          <span className="nav-note">Подготовка за шофьорския изпит</span>
        </div>
      </nav>

      <section className="container home-hero">
        <div className="row align-items-center g-5">
          <div className="col-lg-7">
            <p className="eyebrow"><span className="eyebrow-line" /> УЧИ СПОКОЙНО. КАРАЙ УВЕРЕНО.</p>
            <h1>Пътят към книжката започва <em>тук.</em></h1>
            <p className="hero-copy">
              Упражнявай се с въпроси като на истинския изпит. Без излишен шум —
              само ти, правилата и още една крачка напред.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary start-button" onClick={onStart}>
                Започни листовка <span aria-hidden="true">→</span>
              </button>
              <span className="hero-footnote">20 въпроса · Един тест · Твоето темпо</span>
            </div>
          </div>
          <div className="col-lg-5">
            <aside className="test-preview" aria-label="Структура на листовката">
              <div className="preview-topline">
                <span>ПРЕГЛЕД НА ТЕСТА</span>
                <span className="preview-status"><span /> ГОТОВ</span>
              </div>
              <div className="preview-title">
                <span className="preview-number">01</span>
                <div>
                  <h2>Листовка</h2>
                  <p>Случайно подбрани въпроси</p>
                </div>
              </div>
              <div className="preview-rule" />
              <div className="preview-stats">
                <div><strong>20</strong><span>въпроса</span></div>
                <div><strong>3</strong><span>нива точки</span></div>
                <div><strong>45</strong><span>макс. точки</span></div>
              </div>
              <div className="preview-bottom">
                <span>Въпросите се разбъркват при всяко започване.</span>
                <span className="preview-arrow" aria-hidden="true">↗</span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <footer className="container home-footer">
        <span>Подготви се за пътя.</span>
        <span>България <span aria-hidden="true">·</span> Онлайн подготовка</span>
      </footer>
    </main>
  )
}

export default Index
