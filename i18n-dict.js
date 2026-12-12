/* Übersetzungen der Oberfläche. Zeile: Deutsch|English|Français|Italiano|Español|Português|日本語|한국어
   # = Zahl oder Betrag, * = beliebiger Text (z. B. ein Listen- oder Kartenname), jeweils in derselben Reihenfolge. */
window.I18N_DICT=(()=>{const L=['en','fr','it','es','pt','ja','ko'],D={};
const add=t=>{for(const line of t.split('\n')){const p=line.split('|');if(p.length<8)continue;const e={};L.forEach((l,i)=>e[l]=p[i+1]);D[p[0]]=e}};
add(`Übersicht|Overview|Aperçu|Panoramica|Resumen|Visão geral|概要|개요
Decks & Sammlung|Decks & Collection|Decks & Collection|Deck & Collezione|Mazos y colección|Decks e coleção|デッキ & コレクション|덱 & 컬렉션
Kartensuche|Card search|Recherche de cartes|Ricerca carte|Buscar cartas|Pesquisar cartas|カード検索|카드 검색
Auswertungen|Insights|Analyses|Analisi|Análisis|Análises|分析|분석
Hilfe|Help|Aide|Aiuto|Ayuda|Ajuda|ヘルプ|도움말
Mitglieder|Members|Membres|Membri|Miembros|Membros|メンバー|멤버
Mitglieder:|Members:|Membres :|Membri:|Miembros:|Membros:|メンバー：|멤버:
Einstellungen|Settings|Paramètres|Impostazioni|Ajustes|Definições|設定|설정
Sprache|Language|Langue|Lingua|Idioma|Idioma|言語|언어
Kartendaten werden geladen|Loading card data|Chargement des cartes|Caricamento dati carte|Cargando datos de cartas|A carregar dados das cartas|カードデータを読み込み中|카드 데이터 불러오는 중
Lädt …|Loading …|Chargement …|Caricamento …|Cargando …|A carregar …|読み込み中 …|불러오는 중 …
Wertverlauf der Sammlung|Collection value over time|Évolution de la valeur|Andamento del valore|Evolución del valor|Evolução do valor|コレクション価値の推移|컬렉션 가치 추이
Der Wertverlauf erscheint hier, sobald an mehreren Tagen Werte gespeichert wurden.|The value history appears here once values have been saved on several days.|L’historique apparaît ici dès que des valeurs ont été enregistrées sur plusieurs jours.|L’andamento appare qui quando i valori sono stati salvati in più giorni.|El historial aparece aquí cuando se hayan guardado valores en varios días.|O histórico aparece aqui quando houver valores guardados em vários dias.|複数日の値が保存されると、ここに推移が表示されます。|여러 날의 값이 저장되면 여기에 추이가 표시됩니다.
Der Wertverlauf von „*“ erscheint hier, sobald an mehreren Tagen Werte für dieses Deck gespeichert wurden.|The value history of “*” appears here once values for this deck have been saved on several days.|L’historique de « * » apparaît ici dès que des valeurs ont été enregistrées sur plusieurs jours.|L’andamento di “*” appare qui quando i valori sono stati salvati in più giorni.|El historial de «*» aparece aquí cuando se hayan guardado valores en varios días.|O histórico de “*” aparece aqui quando houver valores guardados em vários dias.|「*」の推移は、複数日の値が保存されるとここに表示されます。|“*”의 추이는 여러 날의 값이 저장되면 여기에 표시됩니다.
Wertverlauf: *|Value history: *|Évolution : *|Andamento: *|Evolución: *|Evolução: *|推移：*|추이: *
Wertverlauf:|Value history:|Évolution :|Andamento:|Evolución:|Evolução:|推移：|추이:
Gespeicherter Tageswert|Saved daily value|Valeur journalière enregistrée|Valore giornaliero salvato|Valor diario guardado|Valor diário guardado|保存された日次値|저장된 일일 값
Geschätzt (Cardmarket-Ø #/#/# Tage)|Estimated (Cardmarket avg. #/#/# days)|Estimé (moy. Cardmarket #/#/# jours)|Stimato (media Cardmarket #/#/# giorni)|Estimado (media Cardmarket #/#/# días)|Estimado (média Cardmarket #/#/# dias)|推定（Cardmarket平均 #/#/#日）|추정 (Cardmarket 평균 #/#/#일)
Heute|Today|Aujourd’hui|Oggi|Hoy|Hoje|今日|오늘
# Karten|# cards|# cartes|# carte|# cartas|# cartas|#枚|#장
Karten in|cards in|cartes dans|carte in|cartas en|cartas em|枚 / |장 /
Listen|lists|listes|liste|listas|listas|リスト|목록
# Listen|# lists|# listes|# liste|# listas|# listas|#リスト|#개 목록
seit #/#/#|since #/#/#|depuis le #/#/#|dal #/#/#|desde el #/#/#|desde #/#/#|#/#/#から|#/#/# 이후
seit #|since #|depuis #|da #|desde #|desde #|#から|# 이후
Preise: Cardmarket, Stand #/#/#|Prices: Cardmarket, as of #/#/#|Prix : Cardmarket, au #/#/#|Prezzi: Cardmarket, al #/#/#|Precios: Cardmarket, a #/#/#|Preços: Cardmarket, em #/#/#|価格：Cardmarket（#/#/#時点）|가격: Cardmarket, #/#/# 기준
Gesamtwert|Total value|Valeur totale|Valore totale|Valor total|Valor total|総額|총 가치
Karten|Cards|Cartes|Carte|Cartas|Cartas|カード|카드
Verschiedene Karten|Different cards|Cartes différentes|Carte diverse|Cartas distintas|Cartas diferentes|カードの種類|카드 종류
Wert nach Tag|Value by tag|Valeur par tag|Valore per tag|Valor por etiqueta|Valor por etiqueta|タグ別の価値|태그별 가치
Wertvollste Listen|Most valuable lists|Listes les plus précieuses|Liste più preziose|Listas más valiosas|Listas mais valiosas|価値の高いリスト|가치 높은 목록
Wertvollste Karten|Most valuable cards|Cartes les plus précieuses|Carte più preziose|Cartas más valiosas|Cartas mais valiosas|価値の高いカード|가치 높은 카드
Größte Preisbewegungen|Biggest price moves|Plus fortes variations|Maggiori variazioni|Mayores cambios de precio|Maiores variações|大きな価格変動|큰 가격 변동
Alle Preisbewegungen|All price moves|Toutes les variations|Tutte le variazioni|Todos los cambios|Todas as variações|すべての価格変動|모든 가격 변동
Gewinn auf Kaufpreis|Gain on purchase price|Plus-value sur prix d’achat|Guadagno sul prezzo d’acquisto|Ganancia sobre precio de compra|Ganho sobre preço de compra|購入価格からの損益|구매가 대비 수익
Noch leer|Still empty|Encore vide|Ancora vuoto|Aún vacío|Ainda vazio|まだ空です|아직 비어 있음
Karte|Card|Carte|Carta|Carta|Carta|カード|카드
Anz.|Qty|Qté|Q.tà|Cant.|Qtd.|数|수량
Stück|Each|Unité|Cad.|Unidad|Unid.|単価|개당
Summe|Total|Total|Totale|Total|Total|合計|합계
Preisalarm:|Price alert:|Alerte prix :|Avviso prezzo:|Alerta de precio:|Alerta de preço:|価格アラート：|가격 알림:
Preisalarm|Price alert|Alerte prix|Avviso prezzo|Alerta de precio|Alerta de preço|価格アラート|가격 알림
Alle ansehen|View all|Tout voir|Vedi tutto|Ver todo|Ver tudo|すべて表示|모두 보기
Deck|Deck|Deck|Deck|Mazo|Deck|デッキ|덱
Binder|Binder|Classeur|Raccoglitore|Carpeta|Pasta|バインダー|바인더
Kiste|Box|Boîte|Scatola|Caja|Caixa|ボックス|상자
Sonstiges|Other|Autre|Altro|Otros|Outros|その他|기타
Neu anlegen|Create new|Créer|Crea nuovo|Crear nuevo|Criar novo|新規作成|새로 만들기
Excel-Import|Excel import|Import Excel|Importa Excel|Importar Excel|Importar Excel|Excel取り込み|Excel 가져오기
Zustand & Sprache|Condition & language|État & langue|Condizione & lingua|Estado e idioma|Estado e idioma|状態 & 言語|상태 & 언어
Zustand & Sprache:|Condition & language:|État & langue :|Condizione & lingua:|Estado e idioma:|Estado e idioma:|状態 & 言語：|상태 & 언어:
Zustand & Sprache, Standard-Sprache|Condition & language, default language|État & langue, langue par défaut|Condizione & lingua, lingua predefinita|Estado e idioma, idioma predeterminado|Estado e idioma, idioma predefinido|状態 & 言語、標準言語|상태 & 언어, 기본 언어
Tags|Tags|Tags|Tag|Etiquetas|Etiquetas|タグ|태그
Tag|Tag|Tag|Tag|Etiqueta|Etiqueta|タグ|태그
Tags verwalten|Manage tags|Gérer les tags|Gestisci tag|Gestionar etiquetas|Gerir etiquetas|タグを管理|태그 관리
Suchen…|Search…|Rechercher…|Cerca…|Buscar…|Pesquisar…|検索…|검색…
Alle Tags|All tags|Tous les tags|Tutti i tag|Todas las etiquetas|Todas as etiquetas|すべてのタグ|모든 태그
Alle|All|Tous|Tutti|Todos|Todos|すべて|전체
Mit Karten|With cards|Avec cartes|Con carte|Con cartas|Com cartas|カードあり|카드 있음
Leer|Empty|Vide|Vuoto|Vacío|Vazio|空|비어 있음
Mit Karten ohne Version|With cards without version|Avec cartes sans version|Con carte senza versione|Con cartas sin versión|Com cartas sem versão|バージョン未設定のカードあり|버전 없는 카드 있음
Name A–Z|Name A–Z|Nom A–Z|Nome A–Z|Nombre A–Z|Nome A–Z|名前 A–Z|이름 A–Z
Name Z–A|Name Z–A|Nom Z–A|Nome Z–A|Nombre Z–A|Nome Z–A|名前 Z–A|이름 Z–A
Wert absteigend|Value, high to low|Valeur décroissante|Valore decrescente|Valor descendente|Valor decrescente|価値の高い順|가치 높은 순
Wert aufsteigend|Value, low to high|Valeur croissante|Valore crescente|Valor ascendente|Valor crescente|価値の低い順|가치 낮은 순
Meiste Karten|Most cards|Le plus de cartes|Più carte|Más cartas|Mais cartas|カードが多い順|카드 많은 순
Wenigste Karten|Fewest cards|Le moins de cartes|Meno carte|Menos cartas|Menos cartas|カードが少ない順|카드 적은 순
Zuletzt geändert|Recently changed|Modifié récemment|Modificato di recente|Cambiado recientemente|Alterado recentemente|最近の変更|최근 변경
Nach Tag|By tag|Par tag|Per tag|Por etiqueta|Por etiqueta|タグ別|태그별
auch Karten durchsuchen|also search cards|chercher aussi les cartes|cerca anche nelle carte|buscar también cartas|pesquisar também cartas|カードも検索|카드도 검색
nach Tag gruppieren|group by tag|grouper par tag|raggruppa per tag|agrupar por etiqueta|agrupar por etiqueta|タグでグループ化|태그별 그룹
Keine Treffer.|No results.|Aucun résultat.|Nessun risultato.|Sin resultados.|Sem resultados.|該当なし。|결과 없음.
← Decks & Sammlung|← Decks & Collection|← Decks & Collection|← Deck & Collezione|← Mazos y colección|← Decks e coleção|← デッキ & コレクション|← 덱 & 컬렉션
Hintergrund|Background|Arrière-plan|Sfondo|Fondo|Fundo|背景|배경
Bearbeiten|Edit|Modifier|Modifica|Editar|Editar|編集|편집
Karte, Produkt oder Zubehör hinzufügen (z. B. Playmat)…|Add card, product or accessory (e.g. playmat)…|Ajouter carte, produit ou accessoire (p. ex. tapis)…|Aggiungi carta, prodotto o accessorio (es. playmat)…|Añadir carta, producto o accesorio (p. ej. tapete)…|Adicionar carta, produto ou acessório (ex. tapete)…|カード・商品・アクセサリーを追加（例：プレイマット）…|카드, 상품, 액세서리 추가 (예: 플레이매트)…
Liste einfügen|Paste list|Coller une liste|Incolla lista|Pegar lista|Colar lista|リストを貼り付け|목록 붙여넣기
Exportieren|Export|Exporter|Esporta|Exportar|Exportar|エクスポート|내보내기
In dieser Liste suchen…|Search this list…|Rechercher dans la liste…|Cerca in questa lista…|Buscar en esta lista…|Pesquisar nesta lista…|このリスト内を検索…|이 목록에서 검색…
Anzahl (###), dann A–Z|Quantity (###), then A–Z|Quantité (###), puis A–Z|Quantità (###), poi A–Z|Cantidad (###), luego A–Z|Quantidade (###), depois A–Z|枚数（###）、次に名前順|수량 (###), 그다음 A–Z
Summe absteigend|Total, high to low|Total décroissant|Totale decrescente|Total descendente|Total decrescente|合計の高い順|합계 높은 순
Preis/Stück absteigend|Price each, high to low|Prix unitaire décroissant|Prezzo cad. decrescente|Precio unitario descendente|Preço unit. decrescente|単価の高い順|개당 가격 높은 순
Anzahl absteigend|Quantity, high to low|Quantité décroissante|Quantità decrescente|Cantidad descendente|Quantidade decrescente|枚数の多い順|수량 많은 순
Set-Code|Set code|Code d’extension|Codice set|Código de set|Código do set|セットコード|세트 코드
Kartenart|Card type|Type de carte|Tipo di carta|Tipo de carta|Tipo de carta|カードの種類|카드 종류
Side Deck|Side Deck|Side Deck|Side Deck|Side Deck|Side Deck|サイドデッキ|사이드 덱
Main Deck|Main Deck|Main Deck|Main Deck|Main Deck|Main Deck|メインデッキ|메인 덱
Extra Deck|Extra Deck|Extra Deck|Extra Deck|Extra Deck|Extra Deck|エクストラデッキ|엑스트라 덱
Monster|Monsters|Monstres|Mostri|Monstruos|Monstros|モンスター|몬스터
Zauber|Spells|Magies|Magie|Mágicas|Magias|魔法|마법
Fallen|Traps|Pièges|Trappole|Trampas|Armadilhas|罠|함정
Fusion|Fusion|Fusion|Fusione|Fusión|Fusão|融合|융합
Synchro|Synchro|Synchro|Synchro|Sincronía|Sincro|シンクロ|싱크로
XYZ|Xyz|Xyz|Xyz|Xyz|Xyz|エクシーズ|엑시즈
Link|Link|Lien|Link|Enlace|Link|リンク|링크
Produkte & Zubehör|Products & accessories|Produits & accessoires|Prodotti & accessori|Productos y accesorios|Produtos e acessórios|商品 & アクセサリー|상품 & 액세서리
Produkte|Products|Produits|Prodotti|Productos|Produtos|商品|상품
Zubehör|Accessories|Accessoires|Accessori|Accesorios|Acessórios|アクセサリー|액세서리
nur ohne Version|only without version|seulement sans version|solo senza versione|solo sin versión|só sem versão|バージョン未設定のみ|버전 없는 것만
zur neuen Karte springen|jump to new card|aller à la nouvelle carte|vai alla nuova carta|saltar a la nueva carta|saltar para a nova carta|新しいカードへ移動|새 카드로 이동
Neu hinzugefügte Karten landen im Side Deck|New cards go to the Side Deck|Les nouvelles cartes vont dans le Side Deck|Le nuove carte vanno nel Side Deck|Las cartas nuevas van al Side Deck|Novas cartas vão para o Side Deck|新しいカードはサイドデッキに入ります|새 카드는 사이드 덱에 추가됩니다
Nach dem Hinzufügen zur neuen Karte scrollen|Scroll to the new card after adding|Défiler vers la nouvelle carte après l’ajout|Scorri alla nuova carta dopo l’aggiunta|Desplazarse a la nueva carta al añadir|Rolar até à nova carta após adicionar|追加後に新しいカードまでスクロール|추가 후 새 카드로 스크롤
Version (Set · Rarität)|Version (set · rarity)|Version (extension · rareté)|Versione (set · rarità)|Versión (set · rareza)|Versão (set · raridade)|バージョン（セット・レアリティ）|버전 (세트 · 레어도)
Preis/Stk|Price each|Prix unit.|Prezzo cad.|Precio ud.|Preço unid.|単価|개당 가격
Kaufpreis/Stk|Paid each|Prix d’achat unit.|Prezzo d’acquisto cad.|Precio de compra ud.|Preço de compra unid.|購入単価|개당 구매가
Kaufpreis pro Stück|Purchase price each|Prix d’achat unitaire|Prezzo d’acquisto cadauno|Precio de compra por unidad|Preço de compra por unidade|1枚あたりの購入価格|개당 구매가
Eigener Preis|Own price|Prix personnel|Prezzo personale|Precio propio|Preço próprio|独自価格|직접 입력 가격
Günstigste Version · #|Cheapest version · #|Version la moins chère · #|Versione più economica · #|Versión más barata · #|Versão mais barata · #|最安バージョン · #|최저가 버전 · #
Ohne Version (Rarität offen)|No version (rarity open)|Sans version (rareté ouverte)|Senza versione (rarità aperta)|Sin versión (rareza abierta)|Sem versão (raridade em aberto)|バージョンなし（レアリティ未定）|버전 없음 (레어도 미정)
Sprache wählen|Choose language|Choisir la langue|Scegli lingua|Elegir idioma|Escolher idioma|言語を選択|언어 선택
Zustand wählen|Choose condition|Choisir l’état|Scegli condizione|Elegir estado|Escolher estado|状態を選択|상태 선택
Zustand|Condition|État|Condizione|Estado|Estado|状態|상태
Fehlt?|Missing?|Manquante ?|Manca?|¿Falta?|Falta?|不足？|부족?
Fehlt|Missing|Manquante|Manca|Falta|Falta|不足|부족
fehlt noch|still missing|manque encore|manca ancora|aún falta|ainda falta|未所持|아직 없음
# fehlen noch|# still missing|# manquent encore|# mancano ancora|faltan #|faltam #|#枚不足|#장 부족
Als fehlend markieren (Soll-Liste)|Mark as missing (want list)|Marquer comme manquante (liste de souhaits)|Segna come mancante (lista desideri)|Marcar como faltante (lista de deseos)|Marcar como em falta (lista de desejos)|不足としてマーク（欲しいリスト）|부족으로 표시 (위시리스트)
Habe ich jetzt|I have it now|Je l’ai maintenant|Ora ce l’ho|Ya la tengo|Já a tenho|入手済み|이제 보유
Side|Side|Side|Side|Side|Side|サイド|사이드
↩ Main|↩ Main|↩ Main|↩ Main|↩ Main|↩ Main|↩ メイン|↩ 메인
Ins Side Deck|To Side Deck|Vers le Side Deck|Nel Side Deck|Al Side Deck|Para o Side Deck|サイドデッキへ|사이드 덱으로
Zurück ins Main/Extra Deck|Back to Main/Extra Deck|Retour au Main/Extra Deck|Torna al Main/Extra Deck|Volver al Main/Extra Deck|Voltar ao Main/Extra Deck|メイン/エクストラに戻す|메인/엑스트라 덱으로
Verschieben|Move|Déplacer|Sposta|Mover|Mover|移動|이동
* verschieben|Move *|Déplacer *|Sposta *|Mover *|Mover *|*を移動|* 이동
Entfernen|Remove|Retirer|Rimuovi|Quitar|Remover|削除|제거
Zuordnen|Match|Associer|Associa|Asignar|Associar|割り当て|연결
↩ Zurückgeben|↩ Return|↩ Rendre|↩ Restituisci|↩ Devolver|↩ Devolver|↩ 返却|↩ 반환
ausgeliehen aus *|borrowed from *|empruntée à *|in prestito da *|prestada de *|emprestada de *|*から借用|*에서 빌림
Zurück in die Liste, aus der die Karte ausgeliehen ist|Back to the list it was borrowed from|Retour dans la liste d’origine|Torna nella lista d’origine|Volver a la lista de origen|Voltar à lista de origem|借りたリストに戻す|빌려온 목록으로 반환
Nach|To|Vers|A|A|Para|移動先|대상
Anzahl|Quantity|Quantité|Quantità|Cantidad|Quantidade|枚数|수량
Abbrechen|Cancel|Annuler|Annulla|Cancelar|Cancelar|キャンセル|취소
Nur ausleihen (die Karte merkt sich, woher sie kommt, und lässt sich zurückgeben)|Only lend (the card remembers where it came from and can be returned)|Prêter seulement (la carte se souvient de son origine et peut être rendue)|Solo prestito (la carta ricorda la provenienza e si può restituire)|Solo prestar (la carta recuerda su origen y se puede devolver)|Só emprestar (a carta lembra a origem e pode ser devolvida)|貸し出しのみ（元の場所を記憶し、返却できます）|빌려주기만 (원래 위치를 기억하고 반환 가능)
Wähle pro Zeile die Version (Set-Code und Rarität), dann gilt der Cardmarket-Preistrend genau dieses Drucks. Ohne Auswahl zählt die günstigste Version. „≈“ heißt: Cardmarket führt mehrere Raritäten im selben Set, die Zuordnung ist geschätzt. Ein eigener Preis im Preisfeld hat immer Vorrang.|Choose the version (set code and rarity) per row to use the Cardmarket price trend of exactly that print. Without a choice the cheapest version counts. “≈” means Cardmarket lists several rarities in the same set, so the match is estimated. Your own price always wins.|Choisis la version (code et rareté) par ligne pour utiliser la tendance Cardmarket de cette impression exacte. Sans choix, la version la moins chère compte. « ≈ » signifie plusieurs raretés dans la même extension, l’attribution est estimée. Un prix personnel est toujours prioritaire.|Scegli per riga la versione (codice e rarità) per usare il trend Cardmarket di quella stampa. Senza scelta conta la versione più economica. “≈” indica più rarità nello stesso set, l’abbinamento è stimato. Un prezzo personale ha sempre la precedenza.|Elige por fila la versión (código y rareza) para usar la tendencia de Cardmarket de esa impresión. Sin elección cuenta la versión más barata. «≈» indica varias rarezas en el mismo set, la asignación es estimada. Un precio propio siempre tiene prioridad.|Escolhe por linha a versão (código e raridade) para usar a tendência Cardmarket dessa impressão. Sem escolha conta a versão mais barata. “≈” indica várias raridades no mesmo set, a associação é estimada. Um preço próprio tem sempre prioridade.|行ごとにバージョン（セットコードとレアリティ）を選ぶと、その版のCardmarket価格トレンドが使われます。未選択なら最安バージョン。「≈」は同じセットに複数レアリティがあり推定であることを示します。独自価格が常に優先されます。|행마다 버전(세트 코드와 레어도)을 고르면 그 판의 Cardmarket 가격 추세가 적용됩니다. 선택하지 않으면 최저가 버전. “≈”는 같은 세트에 여러 레어도가 있어 추정임을 뜻합니다. 직접 입력한 가격이 항상 우선합니다.
Noch keine Karten. Füge oben einzelne Karten hinzu oder füge eine ganze Liste ein.|No cards yet. Add single cards above or paste a whole list.|Pas encore de cartes. Ajoute des cartes ci-dessus ou colle une liste.|Ancora nessuna carta. Aggiungi carte sopra o incolla una lista.|Aún no hay cartas. Añade cartas arriba o pega una lista.|Ainda sem cartas. Adiciona cartas acima ou cola uma lista.|まだカードがありません。上から追加するかリストを貼り付けてください。|아직 카드가 없습니다. 위에서 추가하거나 목록을 붙여넣으세요.
Karten · Wert|cards · value|cartes · valeur|carte · valore|cartas · valor|cartas · valor|枚 · 価値|장 · 가치
Karten ·|cards ·|cartes ·|carte ·|cartas ·|cartas ·|枚 ·|장 ·
Listen ·|lists ·|listes ·|liste ·|listas ·|listas ·|リスト ·|목록 ·
Nicht turnierfähig|Not tournament legal|Non légal en tournoi|Non valido per i tornei|No válido para torneos|Não válido para torneios|大会では使用不可|대회 사용 불가
✓ Turnierfähig nach TCG-Regeln und aktueller Banlist|✓ Tournament legal under TCG rules and the current banlist|✓ Légal selon les règles TCG et la banlist actuelle|✓ Valido secondo le regole TCG e la banlist attuale|✓ Válido según reglas TCG y la banlist actual|✓ Válido segundo as regras TCG e a banlist atual|✓ TCGルールと現在の禁止制限で使用可能|✓ TCG 규칙과 현재 금지 제한 기준 사용 가능
Main Deck hat nur # Karten (mindestens #)|Main Deck has only # cards (minimum #)|Le Main Deck n’a que # cartes (minimum #)|Il Main Deck ha solo # carte (minimo #)|El Main Deck solo tiene # cartas (mínimo #)|O Main Deck só tem # cartas (mínimo #)|メインデッキが#枚しかありません（最低#枚）|메인 덱이 #장뿐입니다 (최소 #장)
Main Deck hat # Karten (höchstens #)|Main Deck has # cards (maximum #)|Le Main Deck a # cartes (maximum #)|Il Main Deck ha # carte (massimo #)|El Main Deck tiene # cartas (máximo #)|O Main Deck tem # cartas (máximo #)|メインデッキが#枚あります（最大#枚）|메인 덱이 #장입니다 (최대 #장)
Extra Deck hat # Karten (höchstens #)|Extra Deck has # cards (maximum #)|L’Extra Deck a # cartes (maximum #)|L’Extra Deck ha # carte (massimo #)|El Extra Deck tiene # cartas (máximo #)|O Extra Deck tem # cartas (máximo #)|エクストラデッキが#枚あります（最大#枚）|엑스트라 덱이 #장입니다 (최대 #장)
Side Deck hat # Karten (höchstens #)|Side Deck has # cards (maximum #)|Le Side Deck a # cartes (maximum #)|Il Side Deck ha # carte (massimo #)|El Side Deck tiene # cartas (máximo #)|O Side Deck tem # cartas (máximo #)|サイドデッキが#枚あります（最大#枚）|사이드 덱이 #장입니다 (최대 #장)
*: #× im Deck, erlaubt keine (verboten)|*: #× in deck, none allowed (forbidden)|* : #× dans le deck, aucune autorisée (interdite)|*: #× nel deck, nessuna consentita (proibita)|*: #× en el mazo, ninguna permitida (prohibida)|*: #× no deck, nenhuma permitida (proibida)|*：デッキに#枚、使用不可（禁止）|*: 덱에 #장, 사용 불가 (금지)
*: #× im Deck, erlaubt #×|*: #× in deck, #× allowed|* : #× dans le deck, #× autorisée(s)|*: #× nel deck, consentite #×|*: #× en el mazo, permitidas #×|*: #× no deck, permitidas #×|*：デッキに#枚、#枚まで|*: 덱에 #장, #장까지 허용
TCG-Banlist: Verboten|TCG banlist: Forbidden|Banlist TCG : Interdite|Banlist TCG: Proibita|Banlist TCG: Prohibida|Banlist TCG: Proibida|TCG禁止制限：禁止|TCG 금지 제한: 금지
TCG-Banlist: Limitiert (#)|TCG banlist: Limited (#)|Banlist TCG : Limitée (#)|Banlist TCG: Limitata (#)|Banlist TCG: Limitada (#)|Banlist TCG: Limitada (#)|TCG禁止制限：制限（#）|TCG 금지 제한: 제한 (#)
TCG-Banlist: Semi-limitiert (#)|TCG banlist: Semi-limited (#)|Banlist TCG : Semi-limitée (#)|Banlist TCG: Semi-limitata (#)|Banlist TCG: Semilimitada (#)|Banlist TCG: Semilimitada (#)|TCG禁止制限：準制限（#）|TCG 금지 제한: 준제한 (#)
Artwork wählen oder hochladen|Choose or upload artwork|Choisir ou importer une illustration|Scegli o carica artwork|Elegir o subir ilustración|Escolher ou carregar ilustração|イラストを選択またはアップロード|일러스트 선택 또는 업로드
Artwork wählen|Choose artwork|Choisir l’illustration|Scegli artwork|Elegir ilustración|Escolher ilustração|イラストを選択|일러스트 선택
Original|Original|Originale|Originale|Original|Original|オリジナル|오리지널
Alternatives Artwork|Alternative artwork|Illustration alternative|Artwork alternativo|Ilustración alternativa|Ilustração alternativa|別イラスト|다른 일러스트
Eigenes Artwork|Own artwork|Illustration personnelle|Artwork personale|Ilustración propia|Ilustração própria|独自イラスト|직접 올린 일러스트
Eigenes Artwork hochladen|Upload own artwork|Importer ma propre illustration|Carica artwork personale|Subir ilustración propia|Carregar ilustração própria|独自イラストをアップロード|직접 일러스트 업로드
Eigenes Artwork löschen|Delete own artwork|Supprimer l’illustration|Elimina artwork personale|Borrar ilustración propia|Apagar ilustração própria|独自イラストを削除|직접 올린 일러스트 삭제
Gilt nur für diese Zeile. Hast du dieselbe Karte in beiden Artworks, entsteht pro Artwork eine eigene Zeile.|Applies to this row only. If you own the card in both artworks, each artwork gets its own row.|S’applique à cette ligne seulement. Si tu as la carte dans les deux illustrations, chacune a sa ligne.|Vale solo per questa riga. Se hai la carta in entrambi gli artwork, ognuno ha la propria riga.|Solo para esta fila. Si tienes la carta con ambas ilustraciones, cada una tiene su fila.|Só para esta linha. Se tens a carta nas duas ilustrações, cada uma tem a sua linha.|この行だけに適用。両方のイラストを持っている場合は、イラストごとに行が分かれます。|이 행에만 적용됩니다. 두 일러스트를 모두 가지고 있으면 일러스트마다 별도 행이 됩니다.
Overframe (*)|Overframe (*)|Overframe (*)|Overframe (*)|Overframe (*)|Overframe (*)|オーバーフレーム（*）|오버프레임 (*)
Wie viele?|How many?|Combien ?|Quante?|¿Cuántas?|Quantas?|何枚？|몇 장?
„*“ · jetzt|“*” · now|« * » · maintenant|“*” · ora|«*» · ahora|“*” · agora|「*」 · 現在|“*” · 현재
# weitere Kopie|# more copy|# copie de plus|# copia in più|# copia más|# cópia a mais|もう#枚|#장 더
„*“ als Zubehör hinzufügen|Add “*” as accessory|Ajouter « * » comme accessoire|Aggiungi “*” come accessorio|Añadir «*» como accesorio|Adicionar “*” como acessório|「*」をアクセサリーとして追加|“*”을(를) 액세서리로 추가
Eigener Eintrag, Preis manuell|Own entry, manual price|Entrée personnelle, prix manuel|Voce personale, prezzo manuale|Entrada propia, precio manual|Entrada própria, preço manual|独自項目、価格は手入力|직접 항목, 가격 수동
Zubehör, Preis manuell|Accessory, manual price|Accessoire, prix manuel|Accessorio, prezzo manuale|Accesorio, precio manual|Acessório, preço manual|アクセサリー、価格は手入力|액세서리, 가격 수동
Produkt · *|Product · *|Produit · *|Prodotto · *|Producto · *|Produto · *|商品 · *|상품 · *
Inhalt anzeigen (# Karten)|Show contents (# cards)|Afficher le contenu (# cartes)|Mostra contenuto (# carte)|Mostrar contenido (# cartas)|Mostrar conteúdo (# cartas)|内容を表示（#枚）|내용 보기 (#장)
Einzeln mehr wert|Worth more as singles|Vaut plus à l’unité|Vale di più in singole|Vale más en sueltas|Vale mais em avulso|単品の方が高い|낱장이 더 가치 있음
Sealed mehr wert|Worth more sealed|Vaut plus scellé|Vale di più sigillato|Vale más precintado|Vale mais selado|未開封の方が高い|미개봉이 더 가치 있음
Deck exportieren|Export deck|Exporter le deck|Esporta deck|Exportar mazo|Exportar deck|デッキをエクスポート|덱 내보내기
.ydk-Datei herunterladen|Download .ydk file|Télécharger le fichier .ydk|Scarica file .ydk|Descargar archivo .ydk|Transferir ficheiro .ydk|.ydkファイルをダウンロード|.ydk 파일 다운로드
YDKe-Code kopieren|Copy YDKe code|Copier le code YDKe|Copia codice YDKe|Copiar código YDKe|Copiar código YDKe|YDKeコードをコピー|YDKe 코드 복사
Als Text kopieren|Copy as text|Copier en texte|Copia come testo|Copiar como texto|Copiar como texto|テキストでコピー|텍스트로 복사
Preisübersicht als PDF|Price overview as PDF|Aperçu des prix en PDF|Riepilogo prezzi in PDF|Resumen de precios en PDF|Resumo de preços em PDF|価格一覧（PDF）|가격 요약 PDF
Preisübersicht als Excel|Price overview as Excel|Aperçu des prix en Excel|Riepilogo prezzi in Excel|Resumen de precios en Excel|Resumo de preços em Excel|価格一覧（Excel）|가격 요약 Excel
Für YGO Omega, Duelingbook und EDOPro. Dort im Deck-Editor „Import“ bzw. „Upload“ wählen.|For YGO Omega, Duelingbook and EDOPro. Choose “Import” or “Upload” in the deck editor.|Pour YGO Omega, Duelingbook et EDOPro. Choisis « Import » ou « Upload » dans l’éditeur.|Per YGO Omega, Duelingbook ed EDOPro. Scegli “Import” o “Upload” nell’editor.|Para YGO Omega, Duelingbook y EDOPro. Elige «Import» o «Upload» en el editor.|Para YGO Omega, Duelingbook e EDOPro. Escolhe “Import” ou “Upload” no editor.|YGO Omega、Duelingbook、EDOPro用。デッキエディタで「Import」または「Upload」を選択。|YGO Omega, Duelingbook, EDOPro용. 덱 에디터에서 “Import” 또는 “Upload”를 선택하세요.
Für YGO Omega und EDOPro: Code kopieren und im Deck-Editor einfügen.|For YGO Omega and EDOPro: copy the code and paste it in the deck editor.|Pour YGO Omega et EDOPro : copie le code et colle-le dans l’éditeur.|Per YGO Omega ed EDOPro: copia il codice e incollalo nell’editor.|Para YGO Omega y EDOPro: copia el código y pégalo en el editor.|Para YGO Omega e EDOPro: copia o código e cola-o no editor.|YGO Omega、EDOPro用：コードをコピーしてデッキエディタに貼り付け。|YGO Omega, EDOPro용: 코드를 복사해 덱 에디터에 붙여넣으세요.
Liste mit Anzahl, Namen und Set-Code, z. B. für Nachrichten.|List with quantity, name and set code, e.g. for messages.|Liste avec quantité, nom et code, p. ex. pour des messages.|Lista con quantità, nome e codice set, es. per messaggi.|Lista con cantidad, nombre y código, p. ej. para mensajes.|Lista com quantidade, nome e código, ex. para mensagens.|枚数・名前・セットコードのリスト（メッセージ用など）|수량, 이름, 세트 코드가 있는 목록 (메시지용 등)
Alle Karten mit Set, Rarität, Sprache, Zustand, Einzel- und Gesamtpreis. Zum Drucken oder Weitergeben.|All cards with set, rarity, language, condition, unit and total price. For printing or sharing.|Toutes les cartes avec extension, rareté, langue, état, prix unitaire et total. À imprimer ou partager.|Tutte le carte con set, rarità, lingua, condizione, prezzo singolo e totale. Da stampare o condividere.|Todas las cartas con set, rareza, idioma, estado, precio unitario y total. Para imprimir o compartir.|Todas as cartas com set, raridade, idioma, estado, preço unitário e total. Para imprimir ou partilhar.|セット・レアリティ・言語・状態・単価・合計付きの全カード。印刷や共有に。|세트, 레어도, 언어, 상태, 개당 및 합계 가격이 있는 모든 카드. 인쇄나 공유용.
Dieselben Infos als .xlsx-Tabelle mit Filter, Set-Namen und Passcodes zum Weiterrechnen.|The same as an .xlsx sheet with filters, set names and passcodes.|Les mêmes infos en tableau .xlsx avec filtres, noms d’extension et codes.|Le stesse info come tabella .xlsx con filtri, nomi set e passcode.|La misma info como tabla .xlsx con filtros, nombres de set y códigos.|A mesma info como tabela .xlsx com filtros, nomes de set e códigos.|同じ内容を.xlsx表で（フィルター、セット名、パスコード付き）|같은 내용을 .xlsx 표로 (필터, 세트 이름, 패스코드 포함)
Hinweis: Ein Main Deck braucht # bis # Karten.|Note: a Main Deck needs # to # cards.|Remarque : un Main Deck doit avoir # à # cartes.|Nota: un Main Deck richiede da # a # carte.|Nota: un Main Deck necesita de # a # cartas.|Nota: um Main Deck precisa de # a # cartas.|注意：メインデッキは#〜#枚必要です。|참고: 메인 덱은 #~#장이 필요합니다.
Karten im Main Deck,|cards in Main Deck,|cartes dans le Main Deck,|carte nel Main Deck,|cartas en el Main Deck,|cartas no Main Deck,|枚（メインデッキ）、|장 (메인 덱),
im Extra Deck. # eigene oder unbekannte Einträge werden ausgelassen.|in Extra Deck. # own or unknown entries are skipped.|dans l’Extra Deck. # entrées personnelles ou inconnues sont ignorées.|nell’Extra Deck. # voci personali o sconosciute vengono saltate.|en el Extra Deck. Se omiten # entradas propias o desconocidas.|no Extra Deck. # entradas próprias ou desconhecidas são ignoradas.|（エクストラデッキ）。独自・不明な#件は除外されます。|(엑스트라 덱). 직접 입력/알 수 없는 #개 항목은 제외됩니다.
Schließen|Close|Fermer|Chiudi|Cerrar|Fechar|閉じる|닫기
Fertig|Done|Terminé|Fatto|Listo|Concluído|完了|완료
Speichern|Save|Enregistrer|Salva|Guardar|Guardar|保存|저장
Löschen|Delete|Supprimer|Elimina|Borrar|Apagar|削除|삭제
Hinzufügen|Add|Ajouter|Aggiungi|Añadir|Adicionar|追加|추가
Prüfen|Check|Vérifier|Verifica|Comprobar|Verificar|確認|확인
Später|Later|Plus tard|Più tardi|Más tarde|Mais tarde|後で|나중에
Zurücksetzen|Reset|Réinitialiser|Reimposta|Restablecer|Repor|リセット|초기화
Standardwerte|Defaults|Valeurs par défaut|Valori predefiniti|Valores predeterminados|Valores predefinidos|初期値|기본값
Name|Name|Nom|Nome|Nombre|Nome|名前|이름
Notiz|Note|Note|Nota|Nota|Nota|メモ|메모
Farbe|Colour|Couleur|Colore|Color|Cor|色|색상
Eigene Farbe|Custom colour|Couleur personnalisée|Colore personalizzato|Color propio|Cor própria|カスタム色|사용자 색상
Farbe der Kategorie|Tag colour|Couleur du tag|Colore del tag|Color de la etiqueta|Cor da etiqueta|タグの色|태그 색상
Farben der Kategorien|Tag colours|Couleurs des tags|Colori dei tag|Colores de etiquetas|Cores das etiquetas|タグの色|태그 색상
Titel|Title|Titre|Titolo|Título|Título|タイトル|제목
Neuer Tag|New tag|Nouveau tag|Nuovo tag|Nueva etiqueta|Nova etiqueta|新しいタグ|새 태그
Nach oben|Move up|Monter|Su|Subir|Subir|上へ|위로
Nach unten|Move down|Descendre|Giù|Bajar|Descer|下へ|아래로
Mit den Pfeilen legst du die Reihenfolge fest. So werden die Tags in „Decks & Sammlung“ angezeigt.|Use the arrows to set the order in which tags appear in “Decks & Collection”.|Les flèches fixent l’ordre d’affichage des tags dans « Decks & Collection ».|Con le frecce imposti l’ordine dei tag in “Deck & Collezione”.|Con las flechas fijas el orden de las etiquetas en «Mazos y colección».|Com as setas defines a ordem das etiquetas em “Decks e coleção”.|矢印で「デッキ & コレクション」でのタグの順番を決めます。|화살표로 “덱 & 컬렉션”의 태그 순서를 정합니다.
Name und Farbe kannst du später über „Bearbeiten“ ändern. Tags gelten für alle Mitglieder.|You can change name and colour later via “Edit”. Tags apply to all members.|Nom et couleur modifiables plus tard via « Modifier ». Les tags valent pour tous les membres.|Nome e colore si cambiano dopo con “Modifica”. I tag valgono per tutti i membri.|Nombre y color se cambian luego con «Editar». Las etiquetas valen para todos.|Nome e cor podem ser alterados depois em “Editar”. As etiquetas valem para todos.|名前と色は後で「編集」から変更できます。タグは全メンバー共通です。|이름과 색상은 나중에 “편집”에서 바꿀 수 있습니다. 태그는 모든 멤버에게 적용됩니다.
z. B. Sammelmappe, Verkauf, Tauschordner|e.g. folder, for sale, trade binder|p. ex. classeur, vente, échange|es. raccoglitore, vendita, scambi|p. ej. carpeta, venta, intercambio|ex. pasta, venda, trocas|例：ファイル、売却用、トレード用|예: 파일, 판매용, 교환용
z. B. Snake-Eye Fire King|e.g. Snake-Eye Fire King|p. ex. Snake-Eye Fire King|es. Snake-Eye Fire King|p. ej. Snake-Eye Fire King|ex. Snake-Eye Fire King|例：Snake-Eye Fire King|예: Snake-Eye Fire King
z. B. Deckbox rot, Regal #|e.g. red deck box, shelf #|p. ex. deck box rouge, étagère #|es. deck box rossa, scaffale #|p. ej. caja roja, estante #|ex. deck box vermelha, prateleira #|例：赤いデッキケース、棚#|예: 빨간 덱박스, 선반 #
z. B. Playmat, Sleeves, Deckbox, Münzen, Würfel – Preis trägst du selbst ein|e.g. playmat, sleeves, deck box, coins, dice – you enter the price yourself|p. ex. tapis, sleeves, deck box, pièces, dés – tu saisis le prix|es. playmat, bustine, deck box, monete, dadi – il prezzo lo inserisci tu|p. ej. tapete, fundas, caja, monedas, dados – el precio lo pones tú|ex. tapete, sleeves, deck box, moedas, dados – o preço é teu|例：プレイマット、スリーブ、デッキケース、コイン、ダイス（価格は手入力）|예: 플레이매트, 슬리브, 덱박스, 코인, 주사위 – 가격은 직접 입력
Diesen Tag gibt es schon|This tag already exists|Ce tag existe déjà|Questo tag esiste già|Esta etiqueta ya existe|Esta etiqueta já existe|このタグは既にあります|이미 있는 태그입니다
Noch # Listen haben diesen Tag. Bitte zuerst ändern.|# lists still use this tag. Please change them first.|# listes utilisent encore ce tag. Modifie-les d’abord.|# liste usano ancora questo tag. Modificale prima.|# listas aún usan esta etiqueta. Cámbialas primero.|# listas ainda usam esta etiqueta. Altera-as primeiro.|まだ#件のリストがこのタグを使っています。先に変更してください。|아직 #개 목록이 이 태그를 사용합니다. 먼저 변경하세요.
Design|Design|Design|Design|Diseño|Design|デザイン|디자인
Design & Farben|Design & colours|Design & couleurs|Design & colori|Diseño y colores|Design e cores|デザイン & 色|디자인 & 색상
Hell oder dunkel|Light or dark|Clair ou sombre|Chiaro o scuro|Claro u oscuro|Claro ou escuro|ライト / ダーク|라이트 / 다크
Wie das Gerät|Like the device|Comme l’appareil|Come il dispositivo|Como el dispositivo|Como o dispositivo|端末に合わせる|기기 설정 따름
Hell|Light|Clair|Chiaro|Claro|Claro|ライト|라이트
Dunkel|Dark|Sombre|Scuro|Oscuro|Escuro|ダーク|다크
Mitternacht und Neon sind immer dunkel, Pharao immer hell. Die Auswahl gilt für dieses Gerät.|Midnight and Neon are always dark, Pharaoh always light. Applies to this device.|Minuit et Néon sont toujours sombres, Pharaon toujours clair. Pour cet appareil.|Mezzanotte e Neon sono sempre scuri, Faraone sempre chiaro. Vale per questo dispositivo.|Medianoche y Neón siempre oscuros, Faraón siempre claro. Para este dispositivo.|Meia-noite e Néon são sempre escuros, Faraó sempre claro. Neste dispositivo.|ミッドナイトとネオンは常にダーク、ファラオは常にライト。この端末に適用。|미드나이트와 네온은 항상 다크, 파라오는 항상 라이트. 이 기기에 적용.
Violett|Violet|Violet|Viola|Violeta|Violeta|バイオレット|바이올렛
Mitternacht|Midnight|Minuit|Mezzanotte|Medianoche|Meia-noite|ミッドナイト|미드나이트
Pharao|Pharaoh|Pharaon|Faraone|Faraón|Faraó|ファラオ|파라오
Klar|Clear|Clair|Chiaro|Claro|Claro|クリア|클리어
Papier|Paper|Papier|Carta|Papel|Papel|ペーパー|페이퍼
Abendrot|Sunset|Crépuscule|Tramonto|Atardecer|Pôr do sol|夕焼け|노을
Frost|Frost|Givre|Gelo|Escarcha|Geada|フロスト|서리
Ozean|Ocean|Océan|Oceano|Océano|Oceano|オーシャン|오션
Wald|Forest|Forêt|Foresta|Bosque|Floresta|フォレスト|숲
Smaragd|Emerald|Émeraude|Smeraldo|Esmeralda|Esmeralda|エメラルド|에메랄드
Kupfer|Copper|Cuivre|Rame|Cobre|Cobre|カッパー|구리
Lavendel|Lavender|Lavande|Lavanda|Lavanda|Lavanda|ラベンダー|라벤더
Sakura|Sakura|Sakura|Sakura|Sakura|Sakura|桜|벚꽃
Schatten|Shadow|Ombre|Ombra|Sombra|Sombra|シャドウ|그림자
Vulkan|Volcano|Volcan|Vulcano|Volcán|Vulcão|火山|화산
Wüstensand|Desert sand|Sable du désert|Sabbia del deserto|Arena del desierto|Areia do deserto|砂漠|사막 모래
Polarlicht|Aurora|Aurore boréale|Aurora boreale|Aurora boreal|Aurora boreal|オーロラ|오로라
Königlich|Royal|Royal|Regale|Real|Real|ロイヤル|로열
Blauauge|Blue-Eyes|Yeux Bleus|Occhi Blu|Ojos Azules|Olhos Azuis|青眼|푸른 눈
Rotauge|Red-Eyes|Yeux Rouges|Occhi Rossi|Ojos Rojos|Olhos Vermelhos|真紅眼|붉은 눈
Magier|Magician|Magicien|Mago|Mago|Mago|マジシャン|마법사
Millennium|Millennium|Millénaire|Millennio|Milenario|Milénio|千年|천년
Holo-Duell|Holo duel|Duel holo|Duello olografico|Duelo holográfico|Duelo holográfico|ホロデュエル|홀로 듀얼
Terminal|Terminal|Terminal|Terminale|Terminal|Terminal|ターミナル|터미널
Synthwave|Synthwave|Synthwave|Synthwave|Synthwave|Synthwave|シンセウェイブ|신스웨이브
Neon|Neon|Néon|Neon|Neón|Néon|ネオン|네온
Nacht|Night|Nuit|Notte|Noche|Noite|ナイト|밤
Konto|Account|Compte|Account|Cuenta|Conta|アカウント|계정
Konto · *|Account · *|Compte · *|Account · *|Cuenta · *|Conta · *|アカウント · *|계정 · *
Besitzer|Owner|Propriétaire|Proprietario|Propietario|Proprietário|オーナー|소유자
Bearbeiter|Editor|Éditeur|Editor|Editor|Editor|編集者|편집자
Leser|Viewer|Lecteur|Lettore|Lector|Leitor|閲覧者|열람자
kein Zugriff|no access|aucun accès|nessun accesso|sin acceso|sem acesso|アクセス権なし|접근 권한 없음
Konto & Benutzername|Account & user name|Compte & nom d’utilisateur|Account & nome utente|Cuenta y nombre de usuario|Conta e nome de utilizador|アカウント & ユーザー名|계정 & 사용자 이름
Konto & Design|Account & design|Compte & design|Account & design|Cuenta y diseño|Conta e design|アカウント & デザイン|계정 & 디자인
Benutzername|User name|Nom d’utilisateur|Nome utente|Nombre de usuario|Nome de utilizador|ユーザー名|사용자 이름
Benutzername gespeichert|User name saved|Nom d’utilisateur enregistré|Nome utente salvato|Nombre de usuario guardado|Nome de utilizador guardado|ユーザー名を保存しました|사용자 이름 저장됨
Wie möchtest du heißen?|What should we call you?|Comment veux-tu t’appeler ?|Come vuoi chiamarti?|¿Cómo quieres llamarte?|Como te queres chamar?|表示名を決めてください|어떤 이름을 쓰시겠어요?
Dieser Benutzername wird oben in der App angezeigt statt deiner E-Mail-Adresse.|This user name is shown at the top of the app instead of your email address.|Ce nom s’affiche en haut de l’app à la place de ton e-mail.|Questo nome appare in alto nell’app al posto della tua email.|Este nombre se muestra arriba en la app en lugar de tu correo.|Este nome aparece no topo da app em vez do teu e-mail.|メールアドレスの代わりにアプリ上部に表示されます。|이 이름은 앱 상단에 이메일 대신 표시됩니다.
z. B. Wladi|e.g. Alex|p. ex. Alex|es. Alex|p. ej. Alex|ex. Alex|例：Alex|예: Alex
Angemeldet als|Signed in as|Connecté en tant que|Accesso come|Sesión iniciada como|Sessão iniciada como|ログイン中：|로그인:
Angemeldet mit *|Signed in with *|Connecté avec *|Accesso con *|Sesión con *|Sessão com *|*でログイン中|*(으)로 로그인됨
Abmelden|Sign out|Se déconnecter|Esci|Cerrar sesión|Terminar sessão|ログアウト|로그아웃
Anmelden|Sign in|Se connecter|Accedi|Iniciar sesión|Iniciar sessão|ログイン|로그인
Konto erstellen|Create account|Créer un compte|Crea account|Crear cuenta|Criar conta|アカウント作成|계정 만들기
Passwort ändern|Change password|Changer le mot de passe|Cambia password|Cambiar contraseña|Alterar palavra-passe|パスワード変更|비밀번호 변경
Passwort (mind. # Zeichen)|Password (min. # characters)|Mot de passe (min. # caractères)|Password (min. # caratteri)|Contraseña (mín. # caracteres)|Palavra-passe (mín. # caracteres)|パスワード（#文字以上）|비밀번호 (최소 #자)
E-Mail|Email|E-mail|Email|Correo|E-mail|メール|이메일
E-Mail-Adresse|Email address|Adresse e-mail|Indirizzo email|Correo electrónico|Endereço de e-mail|メールアドレス|이메일 주소
name@beispiel.de|name@example.com|nom@exemple.fr|nome@esempio.it|nombre@ejemplo.es|nome@exemplo.pt|name@example.jp|name@example.kr
Rolle|Role|Rôle|Ruolo|Rol|Função|役割|역할
Freigeschaltete Personen erstellen beim ersten Besuch mit genau dieser E-Mail-Adresse ein Konto und wählen ein eigenes Passwort. Bearbeiter dürfen Decks und Karten ändern, Leser nur ansehen.|Approved people create an account with exactly this email on their first visit and choose their own password. Editors can change decks and cards, viewers can only look.|Les personnes autorisées créent un compte avec cette adresse lors de leur première visite et choisissent leur mot de passe. Les éditeurs peuvent modifier, les lecteurs seulement consulter.|Le persone abilitate creano un account con questa email alla prima visita e scelgono la password. Gli editor possono modificare, i lettori solo vedere.|Las personas autorizadas crean una cuenta con este correo en su primera visita y eligen contraseña. Los editores pueden cambiar, los lectores solo ver.|As pessoas autorizadas criam conta com este e-mail na primeira visita e escolhem a palavra-passe. Editores podem alterar, leitores só ver.|許可された人は初回アクセス時にこのメールでアカウントを作り、パスワードを決めます。編集者は変更可、閲覧者は閲覧のみ。|허용된 사람은 첫 방문 때 이 이메일로 계정을 만들고 비밀번호를 정합니다. 편집자는 변경 가능, 열람자는 보기만 가능.
Englisch|English|Anglais|Inglese|Inglés|Inglês|英語|영어
Amerikanisches Englisch|American English|Anglais américain|Inglese americano|Inglés americano|Inglês americano|英語（米国）|미국 영어
Deutsch|German|Allemand|Tedesco|Alemán|Alemão|ドイツ語|독일어
Französisch|French|Français|Francese|Francés|Francês|フランス語|프랑스어
Italienisch|Italian|Italien|Italiano|Italiano|Italiano|イタリア語|이탈리아어
Spanisch|Spanish|Espagnol|Spagnolo|Español|Espanhol|スペイン語|스페인어
Portugiesisch|Portuguese|Portugais|Portoghese|Portugués|Português|ポルトガル語|포르투갈어
Japanisch|Japanese|Japonais|Giapponese|Japonés|Japonês|日本語|일본어
Koreanisch|Korean|Coréen|Coreano|Coreano|Coreano|韓国語|한국어
Keine Angabe|Not set|Non indiqué|Non indicato|Sin indicar|Não indicado|未設定|미지정
Mint|Mint|Mint|Mint|Mint|Mint|ミント|민트
Near Mint|Near Mint|Near Mint|Near Mint|Near Mint|Near Mint|ニアミント|니어 민트
Excellent|Excellent|Excellent|Excellent|Excellent|Excellent|エクセレント|엑설런트
Good|Good|Good|Good|Good|Good|グッド|굿
Light Played|Light Played|Light Played|Light Played|Light Played|Light Played|ライトプレイド|라이트 플레이드
Played|Played|Played|Played|Played|Played|プレイド|플레이드
Poor|Poor|Poor|Poor|Poor|Poor|プア|푸어
Standardsprache|Default language|Langue par défaut|Lingua predefinita|Idioma predeterminado|Idioma predefinido|標準言語|기본 언어
für alle Karten ohne eigene Sprachwahl, jederzeit änderbar|for all cards without their own language, can be changed anytime|pour toutes les cartes sans langue propre, modifiable à tout moment|per tutte le carte senza lingua propria, modificabile in ogni momento|para todas las cartas sin idioma propio, cambiable en cualquier momento|para todas as cartas sem idioma próprio, alterável a qualquer momento|個別の言語がないカードすべてに適用、いつでも変更可|자체 언어가 없는 모든 카드에 적용, 언제든 변경 가능
Wie die App-Sprache (*)|Same as app language (*)|Comme la langue de l’app (*)|Come la lingua dell’app (*)|Como el idioma de la app (*)|Como o idioma da app (*)|アプリの言語と同じ（*）|앱 언어와 동일 (*)
Cardmarket liefert kostenlos nur einen Preis pro Druck. Hier legst du fest, wie viel eine Karte je nach Zustand und Sprache vom Cardmarket-Preis abweicht (z. B. # für Light Played). Beides wird multipliziert. Eigene Preise bleiben unverändert. Gilt für alle Mitglieder.|Cardmarket’s free data has only one price per print. Here you set how much a card differs from that price by condition and language (e.g. # for Light Played). Both are multiplied. Own prices stay unchanged. Applies to all members.|Les données gratuites de Cardmarket n’ont qu’un prix par impression. Indique ici l’écart selon l’état et la langue (p. ex. # pour Light Played). Les deux se multiplient. Les prix personnels restent inchangés. Pour tous les membres.|I dati gratuiti di Cardmarket hanno un solo prezzo per stampa. Qui imposti lo scostamento per condizione e lingua (es. # per Light Played). Si moltiplicano. I prezzi personali restano invariati. Vale per tutti.|Los datos gratuitos de Cardmarket tienen un solo precio por impresión. Aquí fijas la diferencia por estado e idioma (p. ej. # para Light Played). Se multiplican. Los precios propios no cambian. Para todos.|Os dados gratuitos da Cardmarket têm um só preço por impressão. Aqui defines a diferença por estado e idioma (ex. # para Light Played). Multiplicam-se. Preços próprios não mudam. Para todos.|Cardmarketの無料データは1版につき1価格のみ。ここで状態と言語ごとの差（例：Light Playedは#）を設定します。両方を掛け合わせます。独自価格は変わりません。全メンバー共通。|Cardmarket 무료 데이터는 판마다 가격이 하나뿐입니다. 여기서 상태와 언어별 차이(예: Light Played는 #)를 정합니다. 둘을 곱합니다. 직접 입력한 가격은 그대로입니다. 모든 멤버에 적용.
Nur auf diesem Gerät gespeichert|Saved on this device only|Enregistré sur cet appareil seulement|Salvato solo su questo dispositivo|Guardado solo en este dispositivo|Guardado só neste dispositivo|この端末にのみ保存|이 기기에만 저장됨
Nur auf diesem Gerät gespeichert: *|Saved on this device only: *|Enregistré sur cet appareil seulement : *|Salvato solo su questo dispositivo: *|Guardado solo en este dispositivo: *|Guardado só neste dispositivo: *|この端末にのみ保存：*|이 기기에만 저장됨: *
Speichern fehlgeschlagen: *|Saving failed: *|Échec de l’enregistrement : *|Salvataggio non riuscito: *|Error al guardar: *|Falha ao guardar: *|保存に失敗：*|저장 실패: *
Fehler: *|Error: *|Erreur : *|Errore: *|Error: *|Erro: *|エラー：*|오류: *
Datenbank-Fehler: *|Database error: *|Erreur de base de données : *|Errore database: *|Error de base de datos: *|Erro da base de dados: *|データベースエラー：*|데이터베이스 오류: *
Die Sammlung ist gerade nicht erreichbar|The collection is currently unreachable|La collection est injoignable pour le moment|La collezione al momento non è raggiungibile|La colección no está disponible ahora|A coleção não está acessível agora|コレクションに接続できません|컬렉션에 연결할 수 없습니다
Kartendaten konnten nicht geladen werden|Card data could not be loaded|Impossible de charger les cartes|Impossibile caricare i dati delle carte|No se pudieron cargar las cartas|Não foi possível carregar as cartas|カードデータを読み込めませんでした|카드 데이터를 불러오지 못했습니다
Set-Daten konnten nicht geladen werden|Set data could not be loaded|Impossible de charger les extensions|Impossibile caricare i set|No se pudieron cargar los sets|Não foi possível carregar os sets|セットデータを読み込めませんでした|세트 데이터를 불러오지 못했습니다
Hinzugefügt|Added|Ajouté|Aggiunto|Añadido|Adicionado|追加しました|추가됨
Zugeordnet|Matched|Associé|Associato|Asignado|Associado|割り当てました|연결됨
Lege zuerst eine zweite Liste an|Create a second list first|Crée d’abord une deuxième liste|Crea prima una seconda lista|Crea primero una segunda lista|Cria primeiro uma segunda lista|先に2つ目のリストを作成してください|먼저 두 번째 목록을 만드세요
#× verschoben nach *|#× moved to *|#× déplacée(s) vers *|#× spostate in *|#× movidas a *|#× movidas para *|#枚を*へ移動|#장을 *(으)로 이동
#× zurück nach *|#× back to *|#× rendue(s) à *|#× restituite a *|#× devueltas a *|#× devolvidas a *|#枚を*へ返却|#장을 *(으)로 반환
Die Ursprungsliste gibt es nicht mehr|The original list no longer exists|La liste d’origine n’existe plus|La lista d’origine non esiste più|La lista de origen ya no existe|A lista de origem já não existe|元のリストはもうありません|원래 목록이 더 이상 없습니다
Neue Karten kommen ins Side Deck|New cards go to the Side Deck|Les nouvelles cartes vont dans le Side Deck|Le nuove carte vanno nel Side Deck|Las cartas nuevas van al Side Deck|Novas cartas vão para o Side Deck|新しいカードはサイドデッキへ|새 카드는 사이드 덱으로
Neue Karten kommen ins Main/Extra Deck|New cards go to the Main/Extra Deck|Les nouvelles cartes vont dans le Main/Extra Deck|Le nuove carte vanno nel Main/Extra Deck|Las cartas nuevas van al Main/Extra Deck|Novas cartas vão para o Main/Extra Deck|新しいカードはメイン/エクストラへ|새 카드는 메인/엑스트라 덱으로
Artwork gelöscht|Artwork deleted|Illustration supprimée|Artwork eliminato|Ilustración borrada|Ilustração apagada|イラストを削除しました|일러스트 삭제됨
Eigenes Artwork gespeichert|Own artwork saved|Illustration enregistrée|Artwork salvato|Ilustración guardada|Ilustração guardada|独自イラストを保存しました|일러스트 저장됨
Artwork nur auf diesem Gerät gespeichert|Artwork saved on this device only|Illustration enregistrée sur cet appareil seulement|Artwork salvato solo su questo dispositivo|Ilustración guardada solo en este dispositivo|Ilustração guardada só neste dispositivo|イラストはこの端末にのみ保存|일러스트가 이 기기에만 저장됨
Bild konnte nicht gelesen werden|Image could not be read|Impossible de lire l’image|Impossibile leggere l’immagine|No se pudo leer la imagen|Não foi possível ler a imagem|画像を読み込めませんでした|이미지를 읽을 수 없습니다
Rarität gespeichert|Rarity saved|Rareté enregistrée|Rarità salvata|Rareza guardada|Raridade guardada|レアリティを保存しました|레어도 저장됨
Excel-Datei gespeichert|Excel file saved|Fichier Excel enregistré|File Excel salvato|Archivo Excel guardado|Ficheiro Excel guardado|Excelファイルを保存しました|Excel 파일 저장됨
PDF gespeichert|PDF saved|PDF enregistré|PDF salvato|PDF guardado|PDF guardado|PDFを保存しました|PDF 저장됨
PDF wird erstellt…|Creating PDF…|Création du PDF…|Creazione PDF…|Creando PDF…|A criar PDF…|PDFを作成中…|PDF 만드는 중…
.ydk-Datei gespeichert|.ydk file saved|Fichier .ydk enregistré|File .ydk salvato|Archivo .ydk guardado|Ficheiro .ydk guardado|.ydkファイルを保存しました|.ydk 파일 저장됨
Export fehlgeschlagen: *|Export failed: *|Échec de l’export : *|Esportazione non riuscita: *|Error al exportar: *|Falha na exportação: *|エクスポート失敗：*|내보내기 실패: *
Reihenfolge nur auf diesem Gerät gespeichert|Order saved on this device only|Ordre enregistré sur cet appareil seulement|Ordine salvato solo su questo dispositivo|Orden guardado solo en este dispositivo|Ordem guardada só neste dispositivo|並び順はこの端末にのみ保存|순서가 이 기기에만 저장됨
Löschen fehlgeschlagen|Deleting failed|Échec de la suppression|Eliminazione non riuscita|Error al borrar|Falha ao apagar|削除に失敗しました|삭제 실패
Höchstens # Karten|At most # cards|# cartes maximum|Al massimo # carte|Máximo # cartas|No máximo # cartas|最大#枚|최대 #장
Kopiert|Copied|Copié|Copiato|Copiado|Copiado|コピーしました|복사됨
. Beim ersten Besuch erstellt jede Person mit dieser Adresse ein Konto mit eigenem Passwort.|. On their first visit, each person with this address creates an account with their own password.|. Lors de sa première visite, chaque personne avec cette adresse crée un compte avec son propre mot de passe.|. Alla prima visita, ogni persona con questo indirizzo crea un account con la propria password.|. En su primera visita, cada persona con esta dirección crea una cuenta con su propia contraseña.|. Na primeira visita, cada pessoa com este endereço cria uma conta com a sua própria palavra-passe.|。初回アクセス時に、このアドレスの各ユーザーが自分のパスワードでアカウントを作成します。|. 처음 방문할 때 이 주소를 가진 사람은 자신의 비밀번호로 계정을 만듭니다.
Abschläge für Zustand und Sprache einrechnen|Apply condition and language discounts|Appliquer les décotes d'état et de langue|Applica le riduzioni per condizione e lingua|Aplicar descuentos por estado e idioma|Aplicar descontos por estado e idioma|状態・言語の割引を反映|상태 및 언어 할인 적용
Alle Raritäten|All rarities|Toutes les raretés|Tutte le rarità|Todas las rarezas|Todas as raridades|すべてのレアリティ|모든 레어도
Als App installieren:|Install as app:|Installer comme application :|Installa come app:|Instalar como app:|Instalar como app:|アプリとしてインストール：|앱으로 설치:
Als CSV exportieren|Export as CSV|Exporter en CSV|Esporta come CSV|Exportar como CSV|Exportar como CSV|CSVで書き出し|CSV로 내보내기
Am Handy im Browser-Menü „Zum Startbildschirm hinzufügen“ wählen, am PC im Chrome/Edge-Adressfeld auf das Installieren-Symbol klicken.|On your phone choose “Add to Home screen” in the browser menu; on a PC click the install icon in the Chrome/Edge address bar.|Sur mobile, choisissez « Ajouter à l'écran d'accueil » dans le menu du navigateur ; sur PC, cliquez sur l'icône d'installation dans la barre d'adresse de Chrome/Edge.|Sul telefono scegli «Aggiungi a schermata Home» nel menu del browser; sul PC fai clic sull'icona di installazione nella barra degli indirizzi di Chrome/Edge.|En el móvil elige «Añadir a pantalla de inicio» en el menú del navegador; en el PC haz clic en el icono de instalar de la barra de direcciones de Chrome/Edge.|No telemóvel escolha «Adicionar ao ecrã principal» no menu do navegador; no PC clique no ícone de instalar na barra de endereço do Chrome/Edge.|スマホではブラウザのメニューから「ホーム画面に追加」を選び、PCではChrome/Edgeのアドレスバーにあるインストールアイコンをクリックします。|휴대폰에서는 브라우저 메뉴에서 '홈 화면에 추가'를 선택하고, PC에서는 Chrome/Edge 주소창의 설치 아이콘을 클릭하세요.
Anteil vom Marktpreis in %|Share of market price in %|Part du prix du marché en %|Quota del prezzo di mercato in %|Porcentaje del precio de mercado|Percentagem do preço de mercado|市場価格に対する割合（%）|시장가 대비 비율(%)
Anzeige und Design gelten für dieses Gerät, Tags, Zustand & Sprache für alle Mitglieder.|Display and design apply to this device; tags, condition & language apply to all members.|L'affichage et le thème s'appliquent à cet appareil ; tags, état et langue à tous les membres.|Visualizzazione e tema valgono per questo dispositivo; tag, condizione e lingua per tutti i membri.|La vista y el diseño se aplican a este dispositivo; etiquetas, estado e idioma a todos los miembros.|A apresentação e o design aplicam-se a este dispositivo; etiquetas, estado e idioma a todos os membros.|表示とデザインはこの端末のみ、タグ・状態・言語は全メンバーに適用されます。|표시와 디자인은 이 기기에만, 태그·상태·언어는 모든 멤버에게 적용됩니다.
Anzeige: Decks|Display: Decks|Affichage : Decks|Visualizzazione: Deck|Vista: Mazos|Apresentação: Decks|表示：デッキ|표시: 덱
Anzeige: Kopfbereich|Display: Header|Affichage : En-tête|Visualizzazione: Intestazione|Vista: Encabezado|Apresentação: Cabeçalho|表示：ヘッダー|표시: 헤더
Anzeige: Listen|Display: Lists|Affichage : Listes|Visualizzazione: Liste|Vista: Listas|Apresentação: Listas|表示：リスト|표시: 목록
Anzeige: Menü|Display: Menu|Affichage : Menu|Visualizzazione: Menu|Vista: Menú|Apresentação: Menu|表示：メニュー|표시: 메뉴
Anzeige: Übersicht|Display: Overview|Affichage : Aperçu|Visualizzazione: Panoramica|Vista: Resumen|Apresentação: Visão geral|表示：概要|표시: 개요
Anzeigen, wer gerade in derselben Liste ist|Show who is in the same list right now|Afficher qui est dans la même liste|Mostra chi è nella stessa lista ora|Mostrar quién está en la misma lista|Mostrar quem está na mesma lista|同じリストを見ている人を表示|같은 목록에 있는 사람 표시
Ausgeliehen|Lent|Prêtées|Prestate|Prestadas|Emprestadas|貸出中|대여 중
Backup herunterladen|Download backup|Télécharger une sauvegarde|Scarica backup|Descargar copia de seguridad|Transferir cópia de segurança|バックアップをダウンロード|백업 다운로드
Backup wiederherstellen|Restore backup|Restaurer une sauvegarde|Ripristina backup|Restaurar copia de seguridad|Restaurar cópia de segurança|バックアップを復元|백업 복원
Banlist-Markierung (TCG)|Banlist badge (TCG)|Marqueur de banlist (TCG)|Indicatore banlist (TCG)|Marca de banlist (TCG)|Marcador de banlist (TCG)|禁止制限マーク（TCG）|금지·제한 표시 (TCG)
Daten|Data|Données|Dati|Datos|Dados|データ|데이터
Deck-Check nach Turnierregeln|Deck check by tournament rules|Vérification du deck selon les règles de tournoi|Controllo del deck secondo le regole dei tornei|Comprobación del mazo según reglas de torneo|Verificação do deck segundo as regras de torneio|大会ルールでデッキチェック|대회 규칙에 따른 덱 검사
Deck-Hintergrund aus Artworks|Deck background from artworks|Fond du deck à partir des illustrations|Sfondo del deck dalle illustrazioni|Fondo del mazo con ilustraciones|Fundo do deck com ilustrações|イラストからデッキ背景|일러스트로 덱 배경
Eigene Preise unverändert übernehmen|Keep own prices unchanged|Garder les prix personnalisés inchangés|Mantieni invariati i prezzi personali|Mantener sin cambios los precios propios|Manter os preços próprios inalterados|自分で設定した価格はそのまま|직접 입력한 가격은 그대로 유지
Eine Karte pro Zeile, z. B. „# Ash Blossom & Joyous Spring“, „Aschblüte & Fröhlicher Frühling x#“ oder einfach der Name. Ein Set-Code in Klammern wählt die Version, z. B. „# Ash Blossom & Joyous Spring (RA#-EN#)“. Auch der Inhalt einer .ydk-Datei funktioniert.|One card per line, e.g. “# Ash Blossom & Joyous Spring”, “Ash Blossom x#” or just the name. A set code in brackets selects the version, e.g. “# Ash Blossom & Joyous Spring (RA#-EN#)”. The contents of a .ydk file work too.|Une carte par ligne, p. ex. « # Ash Blossom & Joyous Spring », « Ash Blossom x# » ou simplement le nom. Un code de set entre parenthèses choisit la version, p. ex. « # Ash Blossom & Joyous Spring (RA#-EN#) ». Le contenu d'un fichier .ydk fonctionne aussi.|Una carta per riga, ad es. «# Ash Blossom & Joyous Spring», «Ash Blossom x#» o solo il nome. Un codice set tra parentesi sceglie la versione, ad es. «# Ash Blossom & Joyous Spring (RA#-EN#)». Funziona anche il contenuto di un file .ydk.|Una carta por línea, p. ej. «# Ash Blossom & Joyous Spring», «Ash Blossom x#» o solo el nombre. Un código de set entre paréntesis elige la versión, p. ej. «# Ash Blossom & Joyous Spring (RA#-EN#)». También funciona el contenido de un archivo .ydk.|Uma carta por linha, p. ex. «# Ash Blossom & Joyous Spring», «Ash Blossom x#» ou apenas o nome. Um código de set entre parênteses escolhe a versão, p. ex. «# Ash Blossom & Joyous Spring (RA#-EN#)». O conteúdo de um ficheiro .ydk também funciona.|1行に1枚。例：「# Ash Blossom & Joyous Spring」「Ash Blossom x#」または名前だけ。括弧内のセットコードで版を指定できます（例：「# Ash Blossom & Joyous Spring (RA#-EN#)」）。.ydkファイルの内容も使えます。|한 줄에 카드 한 장. 예: "# Ash Blossom & Joyous Spring", "Ash Blossom x#" 또는 이름만. 괄호 안의 세트 코드로 버전을 고릅니다. 예: "# Ash Blossom & Joyous Spring (RA#-EN#)". .ydk 파일 내용도 됩니다.
Eine Karte zählt als vorhanden, wenn du genau diesen Set-Code eingetragen hast. Es erscheinen nur Sets, aus denen du mindestens eine Karte hast.|A card counts as owned if you entered exactly this set code. Only sets with at least one of your cards appear.|Une carte compte comme possédée si vous avez saisi exactement ce code de set. Seuls les sets dont vous avez au moins une carte apparaissent.|Una carta conta come posseduta se hai inserito esattamente questo codice set. Compaiono solo i set di cui hai almeno una carta.|Una carta cuenta como tenida si introdujiste exactamente este código de set. Solo aparecen sets de los que tienes al menos una carta.|Uma carta conta como possuída se introduziu exatamente este código de set. Só aparecem sets dos quais tem pelo menos uma carta.|このセットコードを正確に登録したカードだけが所持扱いになります。1枚以上持っているセットだけが表示されます。|이 세트 코드를 정확히 입력한 카드만 보유로 계산됩니다. 카드가 한 장 이상 있는 세트만 표시됩니다.
Einmal pro Tag, an dem jemand die Seite öffnet, wird der Gesamtwert gespeichert und oben als Kurve gezeigt. In einem Deck zeigt die Kurve nur den Wert dieses Decks (ab dem # aufgezeichnet).|Once a day when someone opens the page, the total value is saved and shown as a curve at the top. In a deck the curve shows only that deck's value (recorded since #).|Une fois par jour, quand quelqu'un ouvre la page, la valeur totale est enregistrée et affichée en courbe en haut. Dans un deck, la courbe ne montre que la valeur de ce deck (enregistrée depuis le #).|Una volta al giorno, quando qualcuno apre la pagina, il valore totale viene salvato e mostrato come curva in alto. In un deck la curva mostra solo il valore di quel deck (registrato dal #).|Una vez al día, cuando alguien abre la página, se guarda el valor total y se muestra como curva arriba. En un mazo la curva muestra solo el valor de ese mazo (registrado desde el #).|Uma vez por dia, quando alguém abre a página, o valor total é guardado e mostrado como curva no topo. Num deck a curva mostra só o valor desse deck (registado desde #).|誰かがページを開いた日に1日1回、総額が保存され上部にグラフで表示されます。デッキ内ではそのデッキの価値だけを表示します（#から記録）。|누군가 페이지를 연 날 하루 한 번 총액이 저장되어 위쪽에 그래프로 표시됩니다. 덱 안에서는 그 덱의 가치만 보여 줍니다(# 이후 기록).
Erst ab Stückwert (€)|Only from unit value (€)|Seulement à partir d'une valeur unitaire (€)|Solo da valore unitario (€)|Solo desde valor unitario (€)|Só a partir do valor unitário (€)|単価がこれ以上（€）|개당 가치 이상만 (€)
Fehlkarten|Missing cards|Cartes manquantes|Carte mancanti|Cartas que faltan|Cartas em falta|不足カード|부족한 카드
Fehlkarten & Ausgeliehen|Missing & lent|Manquantes & prêtées|Mancanti e prestate|Faltan y prestadas|Em falta e emprestadas|不足・貸出中|부족 및 대여
Fehlt in|Missing in|Manque dans|Manca in|Falta en|Falta em|不足しているリスト|부족한 곳
Feld „# weitere Kopie“ nach dem Hinzufügen|“# more copy” button after adding|Bouton « # copie de plus » après l'ajout|Pulsante «# copia in più» dopo l'aggiunta|Botón «# copia más» tras añadir|Botão «# cópia a mais» depois de adicionar|追加後に「もう#枚」ボタン|추가 후 '#장 더' 버튼
Gehört in|Belongs in|Appartient à|Appartiene a|Pertenece a|Pertence a|所属先|소속
Gesamt|Total|Total|Totale|Total|Total|合計|합계
Geschätzter Verlauf vor dem ersten gespeicherten Tag|Estimated history before the first saved day|Historique estimé avant le premier jour enregistré|Andamento stimato prima del primo giorno salvato|Historial estimado antes del primer día guardado|Histórico estimado antes do primeiro dia guardado|最初の保存日以前の推定推移|첫 저장일 이전의 추정 추이
Gewinner|Winners|Gagnants|In crescita|Ganadoras|Em alta|値上がり|상승
Gilt für die ganze App auf diesem Gerät. Kartennamen und Kartentexte erscheinen in dieser Sprache, wenn es sie dort gibt, sonst auf Englisch. Die Standardsprache deiner Karten springt mit um.|Applies to the whole app on this device. Card names and texts appear in this language where available, otherwise in English. Your cards' default language switches too.|S'applique à toute l'application sur cet appareil. Les noms et textes des cartes apparaissent dans cette langue s'ils existent, sinon en anglais. La langue par défaut de vos cartes change aussi.|Vale per tutta l'app su questo dispositivo. Nomi e testi delle carte appaiono in questa lingua se disponibili, altrimenti in inglese. Cambia anche la lingua predefinita delle tue carte.|Se aplica a toda la app en este dispositivo. Los nombres y textos de las cartas aparecen en este idioma si existen, si no en inglés. El idioma predeterminado de tus cartas también cambia.|Aplica-se a toda a app neste dispositivo. Os nomes e textos das cartas aparecem neste idioma quando existem, senão em inglês. O idioma predefinido das suas cartas também muda.|この端末のアプリ全体に適用されます。カード名とテキストはこの言語があれば表示し、なければ英語になります。カードの標準言語も切り替わります。|이 기기의 앱 전체에 적용됩니다. 카드 이름과 텍스트는 이 언어가 있으면 그 언어로, 없으면 영어로 표시됩니다. 카드의 기본 언어도 함께 바뀝니다.
Großansicht mit Kartentext beim Überfahren mit der Maus|Large view with card text on mouse hover|Grand aperçu avec texte de la carte au survol|Vista grande con testo della carta al passaggio del mouse|Vista grande con texto al pasar el ratón|Vista grande com texto ao passar o rato|マウスオーバーで大きな画像とテキスト|마우스를 올리면 큰 이미지와 카드 텍스트
Hinweis ab einer Änderung von (%)|Notify from a change of (%)|Signaler à partir d'une variation de (%)|Avvisa da una variazione del (%)|Avisar a partir de un cambio de (%)|Avisar a partir de uma variação de (%)|通知する変動率（%）|알림 기준 변동률 (%)
Hinweis bei starken Preisänderungen|Alert on big price changes|Alerte en cas de forte variation de prix|Avviso per forti variazioni di prezzo|Aviso con grandes cambios de precio|Aviso em grandes variações de preço|大きな価格変動の通知|큰 가격 변동 알림
Höchster Gesamtwert|Highest total value|Valeur totale la plus élevée|Valore totale più alto|Mayor valor total|Maior valor total|合計額が高い順|총액 높은 순
Höchster Preis/Stück|Highest price each|Prix unitaire le plus élevé|Prezzo unitario più alto|Mayor precio por unidad|Maior preço por unidade|単価が高い順|개당 가격 높은 순
In der Deckliste kannst du pro Zeile Sprache und Zustand wählen. Unter „Decks & Sammlung → Zustand & Sprache“ legst du fest, wie viel Prozent das vom Cardmarket-Preis abweicht. Cardmarket liefert kostenlos keine Preise pro Sprache/Zustand, deshalb ist das eine Schätzung.|In the deck list you can choose language and condition per row. Under “Settings → Condition & language” you set how many percent this differs from the Cardmarket price. Cardmarket does not offer free prices per language/condition, so this is an estimate.|Dans la liste, vous choisissez la langue et l'état par ligne. Sous « Paramètres → État & langue », vous fixez l'écart en % par rapport au prix Cardmarket. Cardmarket ne fournit pas gratuitement de prix par langue/état, c'est donc une estimation.|Nella lista puoi scegliere lingua e condizione per riga. In «Impostazioni → Condizione e lingua» stabilisci di quanti punti percentuali si discosta dal prezzo Cardmarket. Cardmarket non fornisce gratis prezzi per lingua/condizione, quindi è una stima.|En la lista puedes elegir idioma y estado por fila. En «Ajustes → Estado e idioma» defines cuánto porcentaje se desvía del precio de Cardmarket. Cardmarket no ofrece gratis precios por idioma/estado, así que es una estimación.|Na lista pode escolher idioma e estado por linha. Em «Definições → Estado e idioma» define quanto por cento difere do preço Cardmarket. O Cardmarket não fornece gratuitamente preços por idioma/estado, por isso é uma estimativa.|リストでは行ごとに言語と状態を選べます。「設定 → 状態と言語」でCardmarket価格との差（%）を決めます。Cardmarketは言語・状態別の価格を無料で提供していないため、推定値です。|목록에서 줄마다 언어와 상태를 고를 수 있습니다. '설정 → 상태 및 언어'에서 Cardmarket 가격과의 차이(%)를 정합니다. Cardmarket은 언어·상태별 가격을 무료로 제공하지 않으므로 추정치입니다.
Karte, Produkt oder Zubehör suchen…|Search card, product or accessory…|Chercher une carte, un produit ou un accessoire…|Cerca carta, prodotto o accessorio…|Buscar carta, producto o accesorio…|Procurar carta, produto ou acessório…|カード・商品・アクセサリーを検索…|카드, 상품 또는 액세서리 검색…
Karten außerhalb deiner Decks, von denen du mehr als|Cards outside your decks of which you have more than|Cartes hors de vos decks dont vous avez plus de|Carte fuori dai tuoi deck di cui hai più di|Cartas fuera de tus mazos de las que tienes más de|Cartas fora dos seus decks das quais tem mais de|デッキ外のカードで、所持数が|덱 밖의 카드 중 보유 수가
Karten eintragen:|Adding cards:|Ajouter des cartes :|Inserire carte:|Añadir cartas:|Adicionar cartas:|カードの登録：|카드 등록:
Karten, die in einer Liste als „Fehlt“ markiert sind (Soll-Liste). Rechts siehst du, wo du die Karte schon hast.|Cards marked “missing” in a list (want list). On the right you see where you already have the card.|Cartes marquées « manquante » dans une liste (liste de souhaits). À droite, vous voyez où vous avez déjà la carte.|Carte segnate come «mancante» in una lista (lista desideri). A destra vedi dove hai già la carta.|Cartas marcadas como «falta» en una lista (lista de deseos). A la derecha ves dónde ya tienes la carta.|Cartas marcadas como «em falta» numa lista (lista de desejos). À direita vê onde já tem a carta.|リストで「不足」とマークしたカード（欲しいものリスト）。右側にそのカードを既に持っている場所が表示されます。|목록에서 '부족'으로 표시한 카드(위시리스트). 오른쪽에 이미 그 카드가 있는 곳이 보입니다.
Kartenbilder (mit Artwork-Auswahl)|Card images (with artwork choice)|Images des cartes (avec choix de l'illustration)|Immagini delle carte (con scelta dell'illustrazione)|Imágenes de cartas (con elección de ilustración)|Imagens das cartas (com escolha de ilustração)|カード画像（イラスト選択あり）|카드 이미지 (일러스트 선택 포함)
Kartendaten: YGOPRODeck, Stand #/#/# Cardmarket-Preisliste: Stand #/#/# wird jeden Morgen automatisch aktualisiert.|Card data: YGOPRODeck, as of #/#/# Cardmarket price guide: as of #/#/# updated automatically every morning.|Données des cartes : YGOPRODeck, au #/#/# Liste de prix Cardmarket : au #/#/# mise à jour automatiquement chaque matin.|Dati delle carte: YGOPRODeck, al #/#/# Listino Cardmarket: al #/#/# aggiornato automaticamente ogni mattina.|Datos de cartas: YGOPRODeck, a #/#/# Lista de precios de Cardmarket: a #/#/# se actualiza automáticamente cada mañana.|Dados das cartas: YGOPRODeck, em #/#/# Lista de preços Cardmarket: em #/#/# atualizada automaticamente todas as manhãs.|カードデータ：YGOPRODeck（#/#/#時点） Cardmarket価格表：#/#/#時点 毎朝自動更新されます。|카드 데이터: YGOPRODeck, #/#/# 기준 Cardmarket 가격표: #/#/# 기준 매일 아침 자동 업데이트됩니다.
Kartendaten: YGOPRODeck, Stand # Cardmarket-Preisliste: Stand # wird jeden Morgen automatisch aktualisiert.|Card data: YGOPRODeck, as of # Cardmarket price guide: as of # updated automatically every morning.|Données des cartes : YGOPRODeck, au # Liste de prix Cardmarket : au # mise à jour automatiquement chaque matin.|Dati delle carte: YGOPRODeck, al # Listino Cardmarket: al # aggiornato automaticamente ogni mattina.|Datos de cartas: YGOPRODeck, a # Lista de precios de Cardmarket: a # se actualiza automáticamente cada mañana.|Dados das cartas: YGOPRODeck, em # Lista de preços Cardmarket: em # atualizada automaticamente todas as manhãs.|カードデータ：YGOPRODeck（#時点） Cardmarket価格表：#時点 毎朝自動更新されます。|카드 데이터: YGOPRODeck, # 기준 Cardmarket 가격표: # 기준 매일 아침 자동 업데이트됩니다.
Kartennamen und Kartentexte in der App-Sprache (sonst Englisch)|Card names and texts in the app language (otherwise English)|Noms et textes des cartes dans la langue de l'appli (sinon anglais)|Nomi e testi delle carte nella lingua dell'app (altrimenti inglese)|Nombres y textos de cartas en el idioma de la app (si no, inglés)|Nomes e textos das cartas no idioma da app (senão inglês)|カード名とテキストをアプリの言語で（なければ英語）|카드 이름과 텍스트를 앱 언어로 (없으면 영어)
Kaufpreis und Gewinn|Purchase price and profit|Prix d'achat et gain|Prezzo d'acquisto e guadagno|Precio de compra y ganancia|Preço de compra e lucro|購入価格と損益|구매가와 손익
Kaufpreise|Purchase prices|Prix d'achat|Prezzi d'acquisto|Precios de compra|Preços de compra|購入価格|구매가
Keine fehlenden Karten markiert.|No missing cards marked.|Aucune carte manquante marquée.|Nessuna carta mancante segnata.|No hay cartas marcadas como faltantes.|Nenhuma carta marcada em falta.|不足カードはありません。|부족으로 표시된 카드가 없습니다.
Liegt in|Located in|Se trouve dans|Si trova in|Está en|Está em|保管場所|보관 위치
Meiste Exemplare|Most copies|Le plus d'exemplaires|Più copie|Más copias|Mais cópias|枚数が多い順|보유 수 많은 순
Mindestens zwei Buchstaben eingeben oder einen Mindestpreis setzen.|Enter at least two letters or set a minimum price.|Saisissez au moins deux lettres ou fixez un prix minimum.|Inserisci almeno due lettere o imposta un prezzo minimo.|Escribe al menos dos letras o pon un precio mínimo.|Escreva pelo menos duas letras ou defina um preço mínimo.|2文字以上入力するか、最低価格を設定してください。|두 글자 이상 입력하거나 최저 가격을 설정하세요.
Mit deiner E-Mail-Adresse und deinem Passwort. Beim ersten Mal wählst du „Konto erstellen“; das klappt nur mit einer Adresse, die der Besitzer freigeschaltet hat.|With your email address and password. The first time, choose “Create account”; this only works with an address the owner has approved.|Avec votre adresse e-mail et votre mot de passe. La première fois, choisissez « Créer un compte » ; cela ne fonctionne qu'avec une adresse autorisée par le propriétaire.|Con il tuo indirizzo e-mail e la password. La prima volta scegli «Crea account»; funziona solo con un indirizzo abilitato dal proprietario.|Con tu correo y tu contraseña. La primera vez elige «Crear cuenta»; solo funciona con una dirección que el propietario haya autorizado.|Com o seu e-mail e palavra-passe. Na primeira vez escolha «Criar conta»; só funciona com um endereço autorizado pelo proprietário.|メールアドレスとパスワードでログインします。初回は「アカウント作成」を選びます。オーナーが許可したアドレスでのみ可能です。|이메일 주소와 비밀번호로 로그인합니다. 처음에는 '계정 만들기'를 선택하세요. 소유자가 허용한 주소만 가능합니다.
Nach dem Hinzufügen zur neuen Karte springen|Scroll to the new card after adding|Aller à la nouvelle carte après l'ajout|Vai alla nuova carta dopo l'aggiunta|Ir a la carta nueva tras añadir|Ir para a nova carta depois de adicionar|追加後に新しいカードへ移動|추가 후 새 카드로 이동
Nichts ausgeliehen. Beim Verschieben einer Karte kannst du „Nur ausleihen“ wählen.|Nothing lent. When moving a card you can choose “Lend only”.|Rien n'est prêté. En déplaçant une carte, vous pouvez choisir « Prêter seulement ».|Niente in prestito. Spostando una carta puoi scegliere «Solo prestito».|Nada prestado. Al mover una carta puedes elegir «Solo prestar».|Nada emprestado. Ao mover uma carta pode escolher «Só emprestar».|貸出中のカードはありません。カードを移動するときに「貸すだけ」を選べます。|대여 중인 카드가 없습니다. 카드를 옮길 때 '대여만'을 선택할 수 있습니다.
Noch keine Kaufpreise erfasst. Schalte unter|No purchase prices yet. Turn on|Aucun prix d'achat saisi. Activez dans|Nessun prezzo d'acquisto inserito. Attiva in|Aún no hay precios de compra. Activa en|Ainda sem preços de compra. Ative em|購入価格はまだありません。|아직 구매가가 없습니다.
Noch keine Änderungen protokolliert. Ab jetzt wird jede Änderung an Listen hier festgehalten.|No changes logged yet. From now on every change to lists is recorded here.|Aucune modification enregistrée. Désormais, chaque modification des listes sera notée ici.|Nessuna modifica registrata. D'ora in poi ogni modifica alle liste verrà annotata qui.|Aún no hay cambios registrados. A partir de ahora cada cambio en las listas se anotará aquí.|Ainda sem alterações registadas. A partir de agora cada alteração às listas fica registada aqui.|まだ変更履歴はありません。今後リストへの変更はすべてここに記録されます。|아직 기록된 변경이 없습니다. 이제부터 목록의 모든 변경이 여기에 기록됩니다.
Nur Karten ab einem Stückwert von (€)|Only cards from a unit value of (€)|Seulement les cartes à partir d'une valeur unitaire de (€)|Solo carte da un valore unitario di (€)|Solo cartas desde un valor unitario de (€)|Só cartas a partir de um valor unitário de (€)|単価がこれ以上のカードのみ（€）|개당 가치 이상의 카드만 (€)
PDF-Export: *|PDF export: *|Export PDF : *|Esporta PDF: *|Exportar PDF: *|Exportar PDF: *|PDF書き出し：*|PDF 내보내기: *
Preisbewegungen|Price moves|Variations de prix|Variazioni di prezzo|Cambios de precio|Variações de preço|価格変動|가격 변동
Pro Karte behalten (Decks zählen mit)|Keep per card (decks count)|À garder par carte (decks compris)|Da tenere per carta (deck inclusi)|Conservar por carta (mazos incluidos)|Manter por carta (decks incluídos)|1種あたり残す枚数（デッキ含む）|카드당 보관 수 (덱 포함)
Rarität|Rarity|Rareté|Rarità|Rareza|Raridade|レアリティ|레어도
Raritäten:|Rarities:|Raretés :|Rarità:|Rarezas:|Raridades:|レアリティ：|레어도:
Reiter „Auswertungen“|“Reports” tab|Onglet « Analyses »|Scheda «Analisi»|Pestaña «Informes»|Separador «Relatórios»|「分析」タブ|'분석' 탭
Reiter „Hilfe“|“Help” tab|Onglet « Aide »|Scheda «Aiuto»|Pestaña «Ayuda»|Separador «Ajuda»|「ヘルプ」タブ|'도움말' 탭
Reiter „Kartensuche“|“Card search” tab|Onglet « Recherche de cartes »|Scheda «Cerca carte»|Pestaña «Buscar cartas»|Separador «Pesquisa de cartas»|「カード検索」タブ|'카드 검색' 탭
Sammlung|Collection|Collection|Collezione|Colección|Coleção|コレクション|컬렉션
Set suchen…|Search set…|Chercher un set…|Cerca set…|Buscar set…|Procurar set…|セットを検索…|세트 검색…
Set-Fortschritt|Set progress|Progression des sets|Avanzamento set|Progreso de sets|Progresso dos sets|セット収集状況|세트 진행도
Setname, Set-Kürzel oder Rarität…|Set name, set code or rarity…|Nom du set, code ou rareté…|Nome del set, codice o rarità…|Nombre del set, código o rareza…|Nome do set, código ou raridade…|セット名・略号・レアリティ…|세트 이름, 코드 또는 레어도…
Sichert alle Listen, Tags und Einstellungen in einer Datei. Lade ab und zu ein Backup herunter.|Saves all lists, tags and settings in one file. Download a backup now and then.|Enregistre toutes les listes, tags et paramètres dans un fichier. Téléchargez une sauvegarde de temps en temps.|Salva tutte le liste, i tag e le impostazioni in un file. Scarica un backup ogni tanto.|Guarda todas las listas, etiquetas y ajustes en un archivo. Descarga una copia de vez en cuando.|Guarda todas as listas, etiquetas e definições num ficheiro. Transfira uma cópia de vez em quando.|すべてのリスト・タグ・設定を1つのファイルに保存します。時々バックアップをダウンロードしてください。|모든 목록, 태그, 설정을 파일 하나에 저장합니다. 가끔 백업을 내려받으세요.
So funktioniert es|How it works|Comment ça marche|Come funziona|Cómo funciona|Como funciona|使い方|사용 방법
Spalte Kaufpreis|Purchase price column|Colonne prix d'achat|Colonna prezzo d'acquisto|Columna precio de compra|Coluna preço de compra|購入価格の列|구매가 열
Standard #: Jeder Kartenpreis wird mit diesem Anteil angesetzt, der Marktwert (#) steht zusätzlich im Kopf.|Default #: every card price is counted at this share; the market value (#) is also shown in the header.|Par défaut # : chaque prix est compté à cette part ; la valeur de marché (#) figure aussi dans l'en-tête.|Predefinito #: ogni prezzo viene calcolato con questa quota; il valore di mercato (#) è indicato anche nell'intestazione.|Predeterminado #: cada precio se cuenta con este porcentaje; el valor de mercado (#) aparece también en el encabezado.|Predefinido #: cada preço é contado com esta percentagem; o valor de mercado (#) aparece também no cabeçalho.|標準 #：各カード価格にこの割合を適用し、市場価格（#）はヘッダーにも表示します。|기본 #: 모든 카드 가격에 이 비율을 적용하며, 시장가(#)는 머리글에도 표시됩니다.
Standard-Anteil vom Marktpreis bei PDF/Excel (%)|Default share of market price for PDF/Excel (%)|Part par défaut du prix du marché pour PDF/Excel (%)|Quota predefinita del prezzo di mercato per PDF/Excel (%)|Porcentaje predeterminado del precio de mercado para PDF/Excel (%)|Percentagem predefinida do preço de mercado para PDF/Excel (%)|PDF/Excelでの市場価格の標準割合（%）|PDF/Excel 기본 시장가 비율 (%)
Summe aller Änderungen:|Sum of all changes:|Somme de toutes les variations :|Somma di tutte le variazioni:|Suma de todos los cambios:|Soma de todas as variações:|変動の合計：|전체 변동 합계:
Tausch & Verkauf|Trade & sell|Échange & vente|Scambio e vendita|Intercambio y venta|Troca e venda|トレード・売却|교환 및 판매
Tipp: Du kannst die Rarität auch mit eintippen, z. B. „Blue-Eyes secret“ oder „ash qcsr“. Ohne Namen, aber mit Rarität oder Mindestpreis siehst du alle passenden Karten deiner Sammlung.|Tip: you can also type the rarity, e.g. “Blue-Eyes secret” or “ash qcsr”. Without a name but with a rarity or minimum price you see all matching cards in your collection.|Astuce : vous pouvez aussi taper la rareté, p. ex. « Blue-Eyes secret » ou « ash qcsr ». Sans nom mais avec une rareté ou un prix minimum, vous voyez toutes les cartes correspondantes de votre collection.|Suggerimento: puoi anche digitare la rarità, ad es. «Blue-Eyes secret» o «ash qcsr». Senza nome ma con rarità o prezzo minimo vedi tutte le carte corrispondenti della tua collezione.|Consejo: también puedes escribir la rareza, p. ej. «Blue-Eyes secret» o «ash qcsr». Sin nombre pero con rareza o precio mínimo ves todas las cartas que coinciden de tu colección.|Dica: também pode escrever a raridade, p. ex. «Blue-Eyes secret» ou «ash qcsr». Sem nome mas com raridade ou preço mínimo vê todas as cartas correspondentes da sua coleção.|ヒント：レアリティも入力できます（例：「Blue-Eyes secret」「ash qcsr」）。名前なしでレアリティか最低価格を指定すると、コレクション内の該当カードがすべて表示されます。|팁: 레어도도 함께 입력할 수 있습니다(예: "Blue-Eyes secret", "ash qcsr"). 이름 없이 레어도나 최저 가격만 지정하면 컬렉션의 해당 카드가 모두 보입니다.
Turnierdeck|Tournament deck|Deck de tournoi|Deck da torneo|Mazo de torneo|Deck de torneio|大会用デッキ|대회용 덱
Vergleich mit|Compare with|Comparer avec|Confronta con|Comparar con|Comparar com|比較対象|비교 기준
Verglichen mit|Compared with|Comparé à|Confrontato con|Comparado con|Comparado com|比較対象|비교 대상
Verglichen wird der heutige Cardmarket-Preistrend mit dem Ø der letzten # Tage (Cardmarket-Preisliste), jeweils mit deinen Abschlägen für Zustand und Sprache. Karten mit eigenem Preis sind ausgenommen.|Today's Cardmarket price trend is compared with the average of the last # days (Cardmarket price guide), each with your condition and language discounts. Cards with an own price are excluded.|La tendance de prix Cardmarket du jour est comparée à la moyenne des # derniers jours (liste de prix Cardmarket), avec vos décotes d'état et de langue. Les cartes à prix personnalisé sont exclues.|Il trend di prezzo Cardmarket di oggi viene confrontato con la media degli ultimi # giorni (listino Cardmarket), con le tue riduzioni per condizione e lingua. Le carte con prezzo personale sono escluse.|Se compara la tendencia de precio de Cardmarket de hoy con la media de los últimos # días (lista de precios de Cardmarket), con tus descuentos por estado e idioma. Se excluyen las cartas con precio propio.|Compara-se a tendência de preço Cardmarket de hoje com a média dos últimos # dias (lista de preços Cardmarket), com os seus descontos de estado e idioma. Cartas com preço próprio ficam de fora.|今日のCardmarket価格トレンドを直近#日の平均（Cardmarket価格表）と比較します。状態・言語の割引を反映し、自分で価格を設定したカードは除外されます。|오늘의 Cardmarket 가격 추세를 최근 #일 평균(Cardmarket 가격표)과 비교하며, 상태·언어 할인을 반영합니다. 직접 가격을 입력한 카드는 제외됩니다.
Verkauf|Sale|Vente|Vendita|Venta|Venda|売却|판매
Verlierer|Losers|Perdants|In calo|Perdedoras|Em baixa|値下がり|하락
Versionen und Preise:|Versions and prices:|Versions et prix :|Versioni e prezzi:|Versiones y precios:|Versões e preços:|バージョンと価格：|버전 및 가격:
Veränderung seit dem Vortag|Change since previous day|Variation depuis la veille|Variazione dal giorno prima|Cambio desde el día anterior|Variação desde o dia anterior|前日からの変動|전일 대비 변동
Vorhanden in|Available in|Disponible dans|Presente in|Disponible en|Disponível em|所持場所|보유 위치
Wer die App nutzen soll, wird vom Besitzer unter „Mitglieder“ mit seiner E-Mail-Adresse freigeschaltet, als|Whoever should use the app is approved by the owner under “Members” with their email address, as|Les personnes qui doivent utiliser l'appli sont autorisées par le propriétaire sous « Membres » avec leur adresse e-mail, en tant que|Chi deve usare l'app viene abilitato dal proprietario in «Membri» con il suo indirizzo e-mail, come|Quien deba usar la app lo autoriza el propietario en «Miembros» con su correo, como|Quem deve usar a app é autorizado pelo proprietário em «Membros» com o seu e-mail, como|アプリを使う人は、オーナーが「メンバー」でメールアドレスを登録して許可します。権限：|앱을 사용할 사람은 소유자가 '멤버'에서 이메일 주소로 허용합니다. 역할:
Wert|Value|Valeur|Valore|Valor|Valor|価値|가치
Wertverlauf-Diagramm|Value history chart|Graphique de l'historique de valeur|Grafico dell'andamento del valore|Gráfico del historial de valor|Gráfico do histórico de valor|価値推移グラフ|가치 추이 차트
Wo liegt welche Karte?|Where is which card?|Où se trouve chaque carte ?|Dove si trova ogni carta?|¿Dónde está cada carta?|Onde está cada carta?|どのカードがどこにある？|어떤 카드가 어디에 있나요?
Zuletzt hinzugefügte Karte hervorheben|Highlight the last added card|Mettre en évidence la dernière carte ajoutée|Evidenzia l'ultima carta aggiunta|Resaltar la última carta añadida|Destacar a última carta adicionada|最後に追加したカードを強調|마지막으로 추가한 카드 강조
die Spalte „Kaufpreis“ ein und trage in deinen Listen ein, was du pro Stück bezahlt hast.|the “Purchase price” column and enter in your lists what you paid per card.|la colonne « Prix d'achat » et indiquez dans vos listes ce que vous avez payé par carte.|la colonna «Prezzo d'acquisto» e inserisci nelle tue liste quanto hai pagato per carta.|la columna «Precio de compra» y anota en tus listas lo que pagaste por carta.|a coluna «Preço de compra» e registe nas suas listas quanto pagou por carta.|で「購入価格」列をオンにし、リストに1枚あたりの支払額を入力してください。|에서 '구매가' 열을 켜고 목록에 장당 지불한 금액을 입력하세요.
einzeln über die Suche (deutsche und englische Namen) oder per „Liste einfügen“ (eine Karte pro Zeile oder .ydk-Inhalt).|one by one via search (German and English names) or with “Paste list” (one card per line or .ydk content).|une par une via la recherche (noms allemands et anglais) ou avec « Coller une liste » (une carte par ligne ou contenu .ydk).|una alla volta con la ricerca (nomi tedeschi e inglesi) o con «Incolla lista» (una carta per riga o contenuto .ydk).|una a una con la búsqueda (nombres en alemán e inglés) o con «Pegar lista» (una carta por línea o contenido .ydk).|uma a uma pela pesquisa (nomes alemães e ingleses) ou com «Colar lista» (uma carta por linha ou conteúdo .ydk).|検索で1枚ずつ（ドイツ語・英語名）、または「リストを貼り付け」で（1行1枚または.ydkの内容）。|검색으로 한 장씩(독일어·영어 이름) 또는 '목록 붙여넣기'로(한 줄에 한 장 또는 .ydk 내용).
geschätzt aus Cardmarket-Ø # Tage: #|estimated from Cardmarket # day avg.: #|estimé d'après la moy. Cardmarket sur # jours : #|stimato dalla media Cardmarket di # giorni: #|estimado de la media de Cardmarket de # días: #|estimado pela média Cardmarket de # dias: #|Cardmarket #日平均から推定：#|Cardmarket #일 평균으로 추정: #
hast (Decks zählen mit), ab|(decks count), from|(decks compris), à partir de|(deck inclusi), da|(mazos incluidos), desde|(decks incluídos), a partir de|枚を超える（デッキ含む）、単価|장을 초과하는 카드(덱 포함), 개당
in der Liste|in the list|dans la liste|nella lista|en la lista|na lista|リスト内|목록에서
jede Version der Karte zählt|any version of the card counts|toute version de la carte compte|conta qualsiasi versione della carta|cuenta cualquier versión de la carta|conta qualquer versão da carta|どの版でも所持扱い|모든 버전 인정
jetzt|now|maintenant|ora|ahora|agora|今|지금
kein Preis|no price|pas de prix|nessun prezzo|sin precio|sem preço|価格なし|가격 없음
offen|open|ouvert|aperto|abierto|aberto|未完了|미완료
pro Stück. Beides änderst du unter|each. You can change both under|par carte. Vous modifiez les deux sous|per carta. Puoi cambiare entrambi in|por unidad. Puedes cambiar ambos en|por unidade. Altera ambos em|。どちらも次で変更できます：|. 둘 다 다음에서 바꿀 수 있습니다:
seit Ø der letzten # Tage|vs. avg. of the last # days|depuis la moy. des # derniers jours|rispetto alla media degli ultimi # giorni|frente a la media de los últimos # días|face à média dos últimos # dias|直近#日平均比|최근 #일 평균 대비
sind auch hier|are also here|sont aussi ici|sono anche qui|también están aquí|também estão aqui|もここにあります|도 여기에 있습니다
sind deine Decks, dein Staple Binder, die Kiste oder alles andere, wo Karten liegen. Jede Karte steht in genau einer Liste; mit „Verschieben“ wanderst du Karten z. B. vom Binder ins Deck.|are your decks, your staple binder, the box or anything else where cards are kept. Each card is in exactly one list; with “Move” you move cards e.g. from the binder into a deck.|sont vos decks, votre classeur de staples, la boîte ou tout autre endroit où se trouvent des cartes. Chaque carte est dans une seule liste ; avec « Déplacer », vous passez des cartes p. ex. du classeur au deck.|sono i tuoi deck, il raccoglitore di staple, la scatola o qualsiasi altro posto dove tieni le carte. Ogni carta è in una sola lista; con «Sposta» sposti le carte ad es. dal raccoglitore al deck.|son tus mazos, tu carpeta de staples, la caja o cualquier otro sitio donde guardas cartas. Cada carta está en una sola lista; con «Mover» pasas cartas, p. ej., de la carpeta al mazo.|são os seus decks, a pasta de staples, a caixa ou qualquer outro sítio onde guarda cartas. Cada carta está numa única lista; com «Mover» passa cartas, p. ex., da pasta para o deck.|はデッキ、汎用カードバインダー、ボックスなどカードを保管する場所です。各カードは1つのリストにだけ入り、「移動」でバインダーからデッキなどへ移せます。|은 덱, 스테이플 바인더, 상자 등 카드를 보관하는 곳입니다. 각 카드는 하나의 목록에만 있으며, '이동'으로 바인더에서 덱 등으로 옮길 수 있습니다.
vorher|before|avant|prima|antes|antes|変更前|이전
Änderung|Change|Variation|Variazione|Cambio|Variação|変動|변동
Änderungen|Changes|Modifications|Modifiche|Cambios|Alterações|変更|변경
Änderungsprotokoll|Change log|Journal des modifications|Registro modifiche|Registro de cambios|Registo de alterações|変更履歴|변경 기록
Ø der letzten # Tage|Avg. of the last # days|Moy. des # derniers jours|Media degli ultimi # giorni|Media de los últimos # días|Média dos últimos # dias|直近#日平均|최근 #일 평균
Ø von gestern|Yesterday's avg.|Moy. d'hier|Media di ieri|Media de ayer|Média de ontem|昨日の平均|어제 평균
Übrig|Spare|En trop|In eccesso|Sobrantes|Sobrantes|余り|여분
€ pro Stück|€ each|€ par carte|€ per carta|€ por unidad|€ por unidade|€／枚|€/장
* (Deck)|* (Deck)|* (Deck)|* (Deck)|* (Mazo)|* (Deck)|*（デッキ）|* (덱)
* (Binder)|* (Binder)|* (Classeur)|* (Raccoglitore)|* (Carpeta)|* (Pasta)|*（バインダー）|* (바인더)
* (Kiste)|* (Box)|* (Boîte)|* (Scatola)|* (Caja)|* (Caixa)|*（ボックス）|* (상자)
* (Sonstiges)|* (Other)|* (Autre)|* (Altro)|* (Otros)|* (Outros)|*（その他）|* (기타)
Import|Import|Importer|Importa|Importar|Importar|インポート|가져오기
Jede Datei wird ein eigenes Deck. Danach prüfst du die erkannten Karten, bevor etwas angelegt wird.|Each file becomes its own deck. You then check the recognised cards before anything is created.|Chaque fichier devient un deck. Vous vérifiez ensuite les cartes reconnues avant toute création.|Ogni file diventa un deck. Poi controlli le carte riconosciute prima che venga creato qualcosa.|Cada archivo se convierte en un mazo. Después revisas las cartas reconocidas antes de crear nada.|Cada ficheiro torna-se um deck. Depois verifica as cartas reconhecidas antes de criar algo.|ファイルごとに1つのデッキになります。作成前に認識されたカードを確認できます。|파일마다 덱 하나가 됩니다. 만들기 전에 인식된 카드를 확인합니다.
Microsoft Office|Microsoft Office|Microsoft Office|Microsoft Office|Microsoft Office|Microsoft Office|Microsoft Office|Microsoft Office
Excel (.xlsx, .xls …), Word (.docx, .doc, .rtf) und PowerPoint (.pptx, .ppt), auch CSV und Text. Zeilen wie „#x Name“ oder Anzahl und Name in eigenen Spalten.|Excel (.xlsx, .xls …), Word (.docx, .doc, .rtf) and PowerPoint (.pptx, .ppt), also CSV and text. Rows like “#x Name” or quantity and name in separate columns.|Excel (.xlsx, .xls …), Word (.docx, .doc, .rtf) et PowerPoint (.pptx, .ppt), aussi CSV et texte. Lignes comme « #x Nom » ou quantité et nom dans des colonnes séparées.|Excel (.xlsx, .xls …), Word (.docx, .doc, .rtf) e PowerPoint (.pptx, .ppt), anche CSV e testo. Righe come «#x Nome» o quantità e nome in colonne separate.|Excel (.xlsx, .xls …), Word (.docx, .doc, .rtf) y PowerPoint (.pptx, .ppt), también CSV y texto. Filas como «#x Nombre» o cantidad y nombre en columnas separadas.|Excel (.xlsx, .xls …), Word (.docx, .doc, .rtf) e PowerPoint (.pptx, .ppt), também CSV e texto. Linhas como «#x Nome» ou quantidade e nome em colunas separadas.|Excel（.xlsx, .xls …）、Word（.docx, .doc, .rtf）、PowerPoint（.pptx, .ppt）、CSVやテキストも可。「#x 名前」形式、または枚数と名前が別の列の行。|Excel(.xlsx, .xls …), Word(.docx, .doc, .rtf), PowerPoint(.pptx, .ppt), CSV와 텍스트도 가능. "#x 이름" 형식이나 수량과 이름이 다른 열에 있는 줄.
Decklisten als PDF, z. B. Turnier-Decklisten oder eigene Ausdrucke. Funktioniert mit PDFs, die echten Text enthalten (keine eingescannten Bilder).|Deck lists as PDF, e.g. tournament deck lists or your own printouts. Works with PDFs that contain real text (not scanned images).|Listes de deck en PDF, p. ex. listes de tournoi ou vos impressions. Fonctionne avec des PDF contenant du vrai texte (pas d'images scannées).|Liste deck in PDF, ad es. liste da torneo o stampe tue. Funziona con PDF che contengono testo vero (non immagini scansionate).|Listas de mazo en PDF, p. ej. listas de torneo o impresiones propias. Funciona con PDF que contienen texto real (no imágenes escaneadas).|Listas de deck em PDF, p. ex. listas de torneio ou impressões próprias. Funciona com PDF com texto real (não imagens digitalizadas).|PDFのデッキリスト（大会用リストや自作の印刷物など）。実際のテキストを含むPDFに対応（スキャン画像は不可）。|PDF 덱 리스트(대회용 리스트나 직접 출력한 것 등). 실제 텍스트가 있는 PDF만 됩니다(스캔 이미지는 불가).
.ydk-Datei|.ydk file|Fichier .ydk|File .ydk|Archivo .ydk|Ficheiro .ydk|.ydkファイル|.ydk 파일
Aus YGO Omega, EDOPro oder Duelingbook. Main, Extra und Side Deck werden übernommen.|From YGO Omega, EDOPro or Duelingbook. Main, Extra and Side Deck are imported.|Depuis YGO Omega, EDOPro ou Duelingbook. Main, Extra et Side Deck sont repris.|Da YGO Omega, EDOPro o Duelingbook. Vengono importati Main, Extra e Side Deck.|De YGO Omega, EDOPro o Duelingbook. Se importan Main, Extra y Side Deck.|Do YGO Omega, EDOPro ou Duelingbook. Main, Extra e Side Deck são importados.|YGO Omega、EDOPro、Duelingbookから。メイン・エクストラ・サイドデッキを取り込みます。|YGO Omega, EDOPro, Duelingbook에서. 메인·엑스트라·사이드 덱을 가져옵니다.
YDKe-Code|YDKe code|Code YDKe|Codice YDKe|Código YDKe|Código YDKe|YDKeコード|YDKe 코드
Code aus YGO Omega oder EDOPro einfügen (beginnt mit „ydke://“).|Paste a code from YGO Omega or EDOPro (starts with “ydke://”).|Collez un code de YGO Omega ou EDOPro (commence par « ydke:// »).|Incolla un codice da YGO Omega o EDOPro (inizia con «ydke://»).|Pega un código de YGO Omega o EDOPro (empieza por «ydke://»).|Cole um código do YGO Omega ou EDOPro (começa por «ydke://»).|YGO OmegaまたはEDOProのコードを貼り付け（「ydke://」で始まる）。|YGO Omega 또는 EDOPro의 코드를 붙여넣기("ydke://"로 시작).
Deckname|Deck name|Nom du deck|Nome del deck|Nombre del mazo|Nome do deck|デッキ名|덱 이름
Weiter|Continue|Continuer|Avanti|Continuar|Continuar|次へ|계속
Turnier-Check (TCG-Regeln und Banlist)|Tournament check (TCG rules and banlist)|Vérification tournoi (règles TCG et banlist)|Controllo torneo (regole TCG e banlist)|Comprobación de torneo (reglas TCG y banlist)|Verificação de torneio (regras TCG e banlist)|大会チェック（TCGルールと禁止制限）|대회 검사 (TCG 규칙 및 금지·제한)
Turnier-Check in Decks (pro Deck schaltbar)|Tournament check in decks (switchable per deck)|Vérification tournoi dans les decks (par deck)|Controllo torneo nei deck (attivabile per deck)|Comprobación de torneo en mazos (por mazo)|Verificação de torneio nos decks (por deck)|デッキの大会チェック（デッキごとに切替）|덱 대회 검사 (덱마다 전환)
Kein gültiger YDKe-Code (beginnt mit ydke://)|Not a valid YDKe code (starts with ydke://)|Code YDKe invalide (commence par ydke://)|Codice YDKe non valido (inizia con ydke://)|Código YDKe no válido (empieza por ydke://)|Código YDKe inválido (começa por ydke://)|無効なYDKeコードです（ydke://で始まります）|올바른 YDKe 코드가 아닙니다(ydke://로 시작)
Keine Karten im Code gefunden|No cards found in the code|Aucune carte trouvée dans le code|Nessuna carta trovata nel codice|No se encontraron cartas en el código|Nenhuma carta encontrada no código|コードにカードが見つかりません|코드에서 카드를 찾지 못했습니다
# unbekannte Passcodes übersprungen|# unknown passcodes skipped|# codes inconnus ignorés|# passcode sconosciuti ignorati|# códigos desconocidos omitidos|# códigos desconhecidos ignorados|不明なパスコード#件をスキップ|알 수 없는 패스코드 #개 건너뜀
Konnte * nicht lesen: *|Could not read *: *|Impossible de lire * : *|Impossibile leggere *: *|No se pudo leer *: *|Não foi possível ler *: *|*を読み込めませんでした：*|*을(를) 읽을 수 없습니다: *
Turnier-Check|Tournament check|Vérification tournoi|Controllo torneo|Comprobación de torneo|Verificação de torneio|大会チェック|대회 검사
Punktelimit|Point cap|Plafond de points|Limite punti|Límite de puntos|Limite de pontos|ポイント上限|포인트 상한
Nicht turnierfähig (*)|Not tournament legal (*)|Non légal en tournoi (*)|Non valido per i tornei (*)|No válido para torneos (*)|Não válido para torneios (*)|大会使用不可（*）|대회 사용 불가 (*)
✓ Turnierfähig in * nach aktueller Banlist|✓ Tournament legal in * under the current banlist|✓ Légal en tournoi en * selon la banlist actuelle|✓ Valido per i tornei in * con la banlist attuale|✓ Válido para torneos en * con la banlist actual|✓ Válido para torneios em * com a banlist atual|✓ 現在の禁止制限で*の大会に使用可能|✓ 현재 금지·제한 기준 * 대회 사용 가능
✓ Turnierfähig in *|✓ Tournament legal in *|✓ Légal en tournoi en *|✓ Valido per i tornei in *|✓ Válido para torneos en *|✓ Válido para torneios em *|✓ *の大会に使用可能|✓ * 대회 사용 가능
*: in * nicht erlaubt|*: not allowed in *|* : interdit en *|*: non consentita in *|*: no permitida en *|*: não permitida em *|*：*では使用不可|*: *에서 사용 불가
*: Link- und Pendelmonster sind in * nicht erlaubt|*: Link and Pendulum monsters are not allowed in *|* : les monstres Lien et Pendule sont interdits en *|*: i mostri Link e Pendulum non sono consentiti in *|*: los monstruos de Enlace y Péndulo no están permitidos en *|*: monstros Link e Pêndulo não são permitidos em *|*：リンク・ペンデュラムモンスターは*では使用不可|*: 링크·펜듈럼 몬스터는 *에서 사용 불가
# Punkte, erlaubt sind #|# points, # allowed|# points, # autorisés|# punti, consentiti #|# puntos, se permiten #|# pontos, permitidos #|#ポイント（上限#）|#포인트, 허용 #
# / # Punkte|# / # points|# / # points|# / # punti|# / # puntos|# / # pontos|# / #ポイント|# / # 포인트
Formatdaten werden noch geladen|Format data is still loading|Données de format en cours de chargement|Dati del formato in caricamento|Cargando datos del formato|A carregar dados do formato|フォーマットデータを読み込み中|포맷 데이터 불러오는 중
Formate & Banlisten|Formats & banlists|Formats & banlists|Formati e banlist|Formatos y banlists|Formatos e banlists|フォーマットと禁止制限|포맷 및 금지·제한
Standardformat für den Turnier-Check|Default format for the tournament check|Format par défaut de la vérification tournoi|Formato predefinito per il controllo torneo|Formato predeterminado para la comprobación|Formato predefinido para a verificação|大会チェックの標準フォーマット|대회 검사 기본 포맷
Genesys-Punktelimit (Standard)|Genesys point cap (default)|Plafond de points Genesys (par défaut)|Limite punti Genesys (predefinito)|Límite de puntos Genesys (predeterminado)|Limite de pontos Genesys (predefinido)|Genesysポイント上限（標準）|Genesys 포인트 상한 (기본)
Gilt für Decks mit Turnier-/Competitive-Tag und alle Decks, in denen du den Turnier-Check einschaltest. Im Deck kannst du das Format jederzeit ändern. Banlisten und Genesys-Punkte werden jeden Morgen automatisch aktualisiert.|Applies to decks with a tournament/competitive tag and every deck where you turn on the tournament check. You can change the format in the deck at any time. Banlists and Genesys points update automatically every morning.|S'applique aux decks avec un tag tournoi/compétitif et à tout deck où vous activez la vérification. Vous pouvez changer le format dans le deck à tout moment. Banlists et points Genesys sont mis à jour chaque matin.|Vale per i deck con tag torneo/competitivo e per ogni deck in cui attivi il controllo. Puoi cambiare il formato nel deck in qualsiasi momento. Banlist e punti Genesys si aggiornano ogni mattina.|Se aplica a mazos con etiqueta torneo/competitivo y a todo mazo donde actives la comprobación. Puedes cambiar el formato en el mazo cuando quieras. Banlists y puntos Genesys se actualizan cada mañana.|Aplica-se a decks com etiqueta torneio/competitivo e a todos os decks onde ativar a verificação. Pode mudar o formato no deck a qualquer momento. Banlists e pontos Genesys atualizam todas as manhãs.|大会/競技タグのデッキと、大会チェックをオンにしたデッキに適用されます。フォーマットはデッキ内でいつでも変更できます。禁止制限とGenesysポイントは毎朝自動更新されます。|대회/경쟁 태그 덱과 대회 검사를 켠 모든 덱에 적용됩니다. 덱에서 언제든 포맷을 바꿀 수 있습니다. 금지·제한과 Genesys 포인트는 매일 아침 자동 업데이트됩니다.
Advanced-Format mit aktueller TCG-Banlist|Advanced format with the current TCG banlist|Format Advanced avec la banlist TCG actuelle|Formato Advanced con la banlist TCG attuale|Formato Advanced con la banlist TCG actual|Formato Advanced com a banlist TCG atual|現在のTCG禁止制限によるアドバンス|현재 TCG 금지·제한 기준 어드밴스
Asiatische Banlist und OCG-Kartenpool|Asian banlist and OCG card pool|Banlist asiatique et pool de cartes OCG|Banlist asiatica e pool di carte OCG|Banlist asiática y cartas OCG|Banlist asiática e cartas OCG|OCG禁止制限とOCGカードプール|OCG 금지·제한과 OCG 카드 풀
Format von 2005 mit eigener Banlist|2005 format with its own banlist|Format de 2005 avec sa propre banlist|Formato del 2005 con banlist propria|Formato de 2005 con banlist propia|Formato de 2005 com banlist própria|2005年の環境（独自の禁止制限）|2005년 환경 (전용 금지·제한)
Format von 2010, nur Kartenpool (keine Banlist-Daten)|2010 format, card pool only (no banlist data)|Format de 2010, pool de cartes seulement (pas de banlist)|Formato del 2010, solo pool di carte (nessuna banlist)|Formato de 2010, solo cartas permitidas (sin banlist)|Formato de 2010, só cartas permitidas (sem banlist)|2010年の環境（カードプールのみ、禁止制限なし）|2010년 환경 (카드 풀만, 금지·제한 데이터 없음)
Punktesystem, keine Link- und Pendelmonster|Point system, no Link or Pendulum monsters|Système de points, sans monstres Lien ni Pendule|Sistema a punti, niente mostri Link o Pendulum|Sistema de puntos, sin monstruos de Enlace ni Péndulo|Sistema de pontos, sem monstros Link nem Pêndulo|ポイント制、リンク・ペンデュラムなし|포인트제, 링크·펜듈럼 몬스터 없음
Genesys mit OCG-Punkteliste|Genesys with the OCG point list|Genesys avec la liste de points OCG|Genesys con la lista punti OCG|Genesys con la lista de puntos OCG|Genesys com a lista de pontos OCG|OCGポイントリストのGenesys|OCG 포인트 목록의 Genesys
* – *|* – *|* – *|* – *|* – *|* – *|* – *|* – *
*: # Punkte|*: # points|* : # points|*: # punti|*: # puntos|*: # pontos|*：#ポイント|*: #포인트
*-Banlist: *|* banlist: *|Banlist * : *|Banlist *: *|Banlist *: *|Banlist *: *|*禁止制限：*|* 금지·제한: *
*: Link- und Pendelmonster nicht erlaubt|*: Link and Pendulum monsters not allowed|* : monstres Lien et Pendule interdits|*: mostri Link e Pendulum non consentiti|*: monstruos de Enlace y Péndulo no permitidos|*: monstros Link e Pêndulo não permitidos|*：リンク・ペンデュラム不可|*: 링크·펜듈럼 불가
`);
window.I18N_ADD=add;return D})();
