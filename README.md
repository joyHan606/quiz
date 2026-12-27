# 상식 퀴즈 대결

각자 휴대폰으로 같은 링크를 열어 겨루는 상식 퀴즈 게임입니다. 가입이나 설치가 필요 없습니다.

- 문제 추가·수정: `questions.js`
- 게임 진행과 화면: `game.js`
- 공부 페이지: `study.html` (같은 `questions.js`를 읽어 새 문제가 저절로 나옵니다. 기록은 기기의 브라우저에만 저장됩니다.)
- 휴대폰끼리의 연결: `net.js` (공개 MQTT 중계 서버 사용. 별명과 점수가 공개 서버를 지나므로 실명은 쓰지 마세요.)

## 출처

- 사진: 위키미디어 공용. 사진별 저작자와 라이선스는 `questions.js`의 `PHOTO_CREDITS`와 게임의 정답 화면에 있습니다. 사진은 크기를 줄였습니다.
- 국기: [flag-icons](https://github.com/lipis/flag-icons) (MIT)
- 나라 윤곽과 세계 지도(`shapes.js`, `world.js`): Natural Earth (퍼블릭 도메인), [world-atlas](https://github.com/topojson/world-atlas)
- 통신: [MQTT.js](https://github.com/mqttjs/MQTT.js) (MIT)

## 회원 기능 (Supabase)

`db/schema.sql`과 `db/002_naegong.sql`을 차례로 Supabase 프로젝트에 적용하고 `config.js`에 프로젝트 주소와 공개용(publishable) 키를 넣으면 켜집니다. 비어 있으면 회원 화면은 나타나지 않습니다. secret 키와 service_role 키는 저장소에 넣지 마세요. `supabase.js`는 supabase-js 2.120.0(MIT)입니다.
