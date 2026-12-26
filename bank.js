// 상식 문제 은행 (번호 20001부터). 번호는 바꾸거나 다시 쓰지 않습니다. 출처와 대조가 끝난 문제만 싣습니다.
// 형식은 questions.js와 같습니다: [번호, 분야, 문제, 정답, [오답 3개], 해설, 그림?]
window.QUESTIONS.push(

);
// 문제가 아직 없는 분야는 화면에서 숨깁니다. 문제가 들어오면 저절로 다시 나옵니다.
for(const c of Object.keys(window.CATS))if(!window.QUESTIONS.some(q=>q[1]===c))delete window.CATS[c];
