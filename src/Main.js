import { useMemo, useState } from 'react';
import guide from './PillGuide.json';
import './css/Main.css';

function getInteraction(firstDrug, secondDrug) {
  const interaction = firstDrug.interactions.find(({ drugId }) => drugId === secondDrug.id)
    || secondDrug.interactions.find(({ drugId }) => drugId === firstDrug.id);

  return interaction || {
    level: 'safe',
    message: 'В учебной базе нет отдельного предупреждения для этой пары. Это не подтверждает безопасность приёма.',
  };
}

export default function Main() {
  const [query, setQuery] = useState('');
  const [selectedDrugs, setSelectedDrugs] = useState([]);
  const [selectedDrugId, setSelectedDrugId] = useState(null);

  const matchingDrugs = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');
    if (!normalizedQuery) return guide.drugs;
    return guide.drugs.filter((drug) => [drug.name, drug.activeIngredient]
      .some((value) => value.toLocaleLowerCase('ru-RU').includes(normalizedQuery)));
  }, [query]);

  const selectedDrug = guide.drugs.find(({ id }) => id === selectedDrugId);
  const canCheck = selectedDrugs.length === 2;
  const compatibility = canCheck ? getInteraction(selectedDrugs[0], selectedDrugs[1]) : null;

  function addDrug(drug) {
    setSelectedDrugs((currentDrugs) => {
      if (currentDrugs.some(({ id }) => id === drug.id) || currentDrugs.length === 2) return currentDrugs;
      return [...currentDrugs, drug];
    });
  }

  function removeDrug(drugId) {
    setSelectedDrugs((currentDrugs) => currentDrugs.filter(({ id }) => id !== drugId));
  }

  return (
    <main className="guide-page">
      <header className="guide-header">
        <div><p className="guide-header__eyebrow">Учебный справочник</p><h1>Проверка лекарств</h1></div>
        <a className="account-link" href="#/auth">Вход / регистрация</a>
      </header>

      <p className="guide-disclaimer" role="note">{guide.disclaimer} Не начинайте и не отменяйте лечение по результатам этой страницы — сверяйтесь с инструкцией и обращайтесь к врачу или фармацевту.</p>

      <section className="guide-layout" aria-label="Поиск препаратов">
        <div className="guide-search">
          <label htmlFor="drug-search">Название или действующее вещество</label>
          <input id="drug-search" type="search" placeholder="Например, ибупрофен" value={query} onChange={(event) => setQuery(event.target.value)} />
          <p className="guide-search__count">Найдено: {matchingDrugs.length}</p>
          <div className="drug-list">
            {matchingDrugs.map((drug) => {
              const isAdded = selectedDrugs.some(({ id }) => id === drug.id);
              return (
                <article className="drug-card" key={drug.id}>
                  <p className="drug-card__category">{drug.category}</p>
                  <h2>{drug.name}</h2>
                  <p>Действующее вещество: {drug.activeIngredient}</p>
                  <div className="drug-card__actions">
                    <button type="button" className="text-button" onClick={() => setSelectedDrugId(drug.id)}>Подробнее</button>
                    <button type="button" onClick={() => addDrug(drug)} disabled={isAdded || selectedDrugs.length === 2}>{isAdded ? 'Добавлено' : 'Добавить'}</button>
                  </div>
                </article>
              );
            })}
            {!matchingDrugs.length && <p className="empty-state">Ничего не найдено. Попробуйте другое название.</p>}
          </div>
        </div>

        <aside className="compatibility-panel" aria-live="polite">
          <h2>Проверить совместимость</h2>
          <p>Добавьте ровно два препарата для базовой проверки.</p>
          <div className="selected-drugs">
            {selectedDrugs.map((drug) => <div className="selected-drug" key={drug.id}><span>{drug.name}</span><button type="button" onClick={() => removeDrug(drug.id)} aria-label={`Удалить ${drug.name}`}>×</button></div>)}
            {Array.from({ length: 2 - selectedDrugs.length }).map((_, index) => <div className="selected-drug selected-drug--empty" key={index}>Выберите препарат</div>)}
          </div>
          {compatibility && <div className={`compatibility-result compatibility-result--${compatibility.level}`}><strong>{guide.compatibilityLevels[compatibility.level]}</strong><p>{compatibility.message}</p></div>}
          {!canCheck && <p className="compatibility-panel__hint">Для проверки не хватает ещё {2 - selectedDrugs.length} препарата.</p>}
        </aside>
      </section>

      {selectedDrug && <section className="drug-details" aria-labelledby="details-title">
        <button type="button" className="close-button" onClick={() => setSelectedDrugId(null)}>Закрыть</button>
        <p className="drug-card__category">{selectedDrug.category}</p>
        <h2 id="details-title">{selectedDrug.name}</h2>
        <p><strong>Действующее вещество:</strong> {selectedDrug.activeIngredient}</p>
        <div className="detail-columns">
          <div><h3>Показания</h3><ul>{selectedDrug.indications.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div><h3>Противопоказания</h3><ul>{selectedDrug.contraindications.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div><h3>Предупреждения</h3><ul>{selectedDrug.warnings.map((item) => <li key={item}>{item}</li>)}</ul></div>
        </div>
      </section>}
    </main>
  );
}
