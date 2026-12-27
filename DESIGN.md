---
version: 'alpha'
name: A2O — Atom to Orbit
description: 원자부터 궤도까지 같은 눈금과 짧은 실험으로 이해하는 한국어 과학 지도
colors:
  primary: '{colors.ink}'
  bg: '#f7f8f4'
  surface: '#fff'
  ink: '#162a33'
  reading-ink: '#344e57'
  muted: '#586b74'
  line: '#d9e2e0'
  teal: '#286875'
  soft-teal: '#e8f0ef'
  copper: '#d6a16a'
  deep: '#102832'
  on-deep: '#f4f6f2'
  on-deep-muted: '#c2d2d5'
  instrument-accent: '#ffd59f'
  instrument: '#102e36'
  instrument-raised: '#193d46'
  instrument-line: '#52747a'
  control-border: '#86a5a8'
  control-selected: '#bde6df'
  control-ink: '#102e36'
  instrument-focus: '#a7e4e1'
  focus: '#388399'
  primary-pressed: '#204e5a'
  muted-mark: '#8ca5a7'
  current-link: '#d7eae7'
  current-link-dark: '#244850'
typography:
  story-body:
    fontFamily: A2OSans
    fontSize: 18px
    fontWeight: 400
    lineHeight: '1.9'
  section-title:
    fontFamily: A2OSans
    fontSize: 27px
    fontWeight: 750
    lineHeight: '1.45'
  action:
    fontFamily: A2OSans
    fontSize: 14px
    fontWeight: 650
rounded:
  action: 7px
  figure: 12px
spacing:
  compact: 8px
  related: 16px
  group: 24px
  mobile-gutter: 20px
motion:
  feedback:
    duration: 150ms
    timingFunction: ease
components:
  page:
    backgroundColor: '{colors.bg}'
    textColor: '{colors.ink}'
  divider:
    backgroundColor: '{colors.line}'
  story:
    backgroundColor: '{colors.bg}'
    textColor: '{colors.reading-ink}'
  lead-marker:
    backgroundColor: '{colors.copper}'
  caption:
    backgroundColor: '{colors.bg}'
    textColor: '{colors.muted}'
  current-section:
    backgroundColor: '{colors.current-link}'
    textColor: '{colors.ink}'
    rounded: '{rounded.action}'
  text-link:
    textColor: '{colors.teal}'
  inline-link:
    backgroundColor: '{colors.soft-teal}'
    textColor: '{colors.teal}'
  instrument-link:
    textColor: '{colors.control-selected}'
  focus-outline:
    backgroundColor: '{colors.focus}'
  primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.surface}'
    rounded: '{rounded.action}'
  primary-hover:
    backgroundColor: '{colors.teal}'
  primary-active:
    backgroundColor: '{colors.primary-pressed}'
    textColor: '{colors.surface}'
  instrument-caption:
    backgroundColor: '{colors.deep}'
    textColor: '{colors.on-deep-muted}'
  instrument-value:
    backgroundColor: '{colors.deep}'
    textColor: '{colors.instrument-accent}'
  instrument:
    backgroundColor: '{colors.deep}'
    textColor: '{colors.on-deep}'
---

# A2O — Atom to Orbit

## Overview

**Editorial Observatory**. 과학책의 질문과 직접 움직여 보는 관측 도구가 한 화면에 있다. 초등학생이 처음 읽더라도 어디를 조작하고 무엇을 비교할지 알 수 있게 한다. 상단 순서는 크기 탐험, 궤도 탐험, 과학 이야기다. [마스터 가이드](docs/A2O_MASTER_GUIDE.md)와 소유자의 최신 결정을 우선한다.

## Colors

종이색 바탕에 잉크색 제목과 한 단계 옅은 본문을 놓는다. 청록은 링크, 선택한 주제, 현재 읽는 절에 쓴다. 어두운 청록 패널 안에서는 밝은 숫자와 선으로 차이를 보여 준다. 구리색은 짧은 강조선에 쓴다. 밝은 종이 위 작은 글자에는 잉크나 청록을 쓴다. 각 색은 [공통 CSS](src/lib/styles.css)의 같은 이름 변수와 짝을 이룬다.

## Typography

한글 본문은 SUIT 기반 A2OSans로 쓴다. 400부터 900까지의 굵기를 사용한다. 가변 굵기를 적용하지 못하는 환경에서도 본문을 읽을 수 있도록 글꼴 파일의 기본 굵기는 400으로 둔다. 제목은 어절과 뜻을 따라 균형 있게 끊고 본문은 충분한 줄 간격을 둔다. 한글 자간은 기본을 쓴다. 측정값에는 자릿수 폭을 맞춘 숫자를, 지수와 계산에는 고정폭 글자를 쓴다. 새 한글은 배포 글꼴의 포함 여부를 확인한다.

## Layout

페이지 최대 폭은 1240px, 글의 읽기 폭은 720px다. 홈은 질문과 작동하는 그림을 짝짓는다. 목록에는 실제 실험의 축소 그림, 주제, 제목, 해 볼 행동 하나를 둔다. 화면이 넓으면 본문 바깥에 목차를 두고 좁아지면 읽는 순서 속으로 옮긴다. 복잡한 도표는 같은 눈금을 유지하고 필요한 경우 설명을 그림 아래로 옮긴다.

## Elevation & Depth

여백, 명도, 얇은 구분선으로 묶는다. 그림과 글 자체가 가장 먼저 보이게 한다. 그림자는 궤도 조작부처럼 움직이는 배경에서 분리가 필요할 때만 쓴다.

## Shapes

로고의 SVG 비율과 여백을 지킨다. 그림과 제어 버튼의 모서리는 작게 둥글린다. 지름, 높이, 두께를 나타내는 선의 끝이 실제 도형의 측정 지점에 닿아야 한다. 크기와 거리를 다른 비율로 그린 경우 가까운 곳에 알려 준다.

## Motion & Micro-interaction

조작이 값과 그림을 어떻게 바꾸는지 바로 보여 준다. 사용자가 누르기 전에는 소리를 내지 않는다. 화면을 옮기거나 탭을 숨겼을 때 재생이 남지 않게 한다. 동작 감소 설정에서는 장식 효과를 줄이고 직접 움직이는 실험과 정지 그림을 유지한다. 터치와 키보드 모두 같은 내용을 살펴볼 수 있어야 한다.

## Voice & Content Strategy

한 문장에 한 가지 행동을 담는다. “자동차를 멈춰 보세요. 두 그래프에서 선이 어떻게 달라지나요?”처럼 먼저 볼 곳을 짚는다. 들은 소리나 본 그림에 과학 용어를 이어 붙인다. 길이는 무엇의 지름·굵기·거리인지, 수치는 대표값인지 규격인지 밝힌다. 계산과 원자료는 궁금한 독자가 직접 펼칠 수 있게 한다. 실험 도중에 채점을 요구하지 않는다.

## Components

- **크기 탐험기**에서 두 천체를 함께 그리면 두 지름에 같은 축척을 쓴다. 선택한 길이와 눈금이 가리키는 기준 길이를 구분한다. 비교 결과는 출처가 있는 SI 값에서 계산한다.
- **과학 이야기**의 검색은 주제 필터와 함께 작동한다. 모든 글은 검색 없이도 링크로 접근할 수 있다. 실험이 도입 바로 뒤에 있으면 별도 바로가기를 반복하지 않는다.
- **궤도 탐험기**는 관찰 기준과 확대 여부를 밝힌다. 지구가 지나온 길을 태양과 은하에서 각각 어떻게 그렸는지 그림 근처에서 설명한다.
- **버튼과 링크**는 키보드 포커스가 보여야 한다. 주요 조작은 44px 이상을 목표로 하고 활성 상태를 글자와 모양으로도 표시한다. 선택 상자의 초점은 안쪽에 표시한다. 시스템에서 색을 강제할 때도 그 자리에 표시가 남아야 한다.
- **실험 조작**은 `.experiment` 안에 둔다. 어두운 바탕에서 재생은 살구색, 선택한 조건은 연한 민트색, 보조 동작은 테두리로 구별한다. 종이색 실험에서는 잉크색과 청록색을 쓴다. 선택한 탭은 밑줄과 글자 굵기도 바꾼다. 움직임 줄이기 설정에서 한 단계씩 볼 수 있는 실험은 해당 조작을 우선할 수 있다. 같은 목적의 짧은 선택지는 좁은 화면에서도 한 줄에 담고, 글자를 키웠을 때 버튼 높이가 늘어나도록 한다.
- **두 장면 비교**는 같은 시각의 그림을 한 화면에서 볼 수 있게 한다. 축척과 기준선은 그림 사이에서 일치시킨다. 그림의 작은 글자는 읽을 수 있는 크기로 밖에 배치한다. 화면 위에 떠 있는 이동 버튼이 실험을 가리지 않게 한다.
- **이야기 찾기**는 그림 보기와 목록 보기에 같은 검색어와 주제를 적용한다. 글을 읽고 돌아오면 이전 목록으로 이어진다. 제목만 훑는 화면에서는 실험의 작은 그림을 반복하지 않는다.

### 링크와 현재 위치

어디로 이동할지 누르기 전에 알 수 있어야 한다. [공통 링크 스타일](src/lib/links.css)을 사용한다. 링크는 기본 상태와 마우스를 올린 상태 모두 밑줄을 쓰지 않는다.

| 위치                  | 표시 방법                                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 다른 페이지로 이동    | 제목이나 동작 뒤에 →를 붙인다. 상위 목록으로 돌아갈 때는 ←를 앞에 둔다.                                                |
| 이 페이지 안에서 이동 | 실험이나 출처로 내려갈 때는 ↓, 맨 위로 돌아갈 때는 ↑를 쓴다.                                                           |
| 외부 원자료           | 네모 밖으로 나가는 ↗를 붙인다. 외부 주소를 뜻하며 새 창 여부와는 별개다.                                               |
| 메뉴·필터·목차        | 아이콘과 이름, 번호 등 기존 단서를 살린다. 현재 항목은 `aria-current`와 채운 배경, 굵은 글씨로 표시한다.               |
| 이야기 카드           | 카드 전체를 하나의 링크로 누를 수 있게 한다. 화살표는 하나만 두고 제목의 색으로 반응한다.                              |
| 문장 속 링크·각주     | 문장 속 이동 문구는 옅은 바탕으로 묶는다. 번호만 있는 출처는 대괄호와 출처 이름으로 구분하며 화살표를 반복하지 않는다. |

이동은 `href`가 있는 링크, 재생이나 조건 변경은 버튼으로 만든다. 링크 문구에는 장식용 화살표를 직접 입력하지 않는다. 문장과 떨어진 단독 링크에는 `.text-link`를 붙여 누를 수 있는 높이를 44px 이상 확보한다. 어두운 실험판에서는 밝은 민트색을 사용한다. 키보드 초점은 현재 위치와 별도의 윤곽선으로 표시한다. 글자가 커지거나 줄이 바뀌어도 아이콘과 문구가 함께 보이도록 확인한다.

## Do's and Don'ts

기존 화면을 먼저 촬영한다. 찾기, 움직이기, 설명 읽기, 다른 글로 가기를 실제로 해 본다. 같은 폭에서 수정 결과를 다시 촬영하고 320px, 글자 확대, 키보드, 스크립트를 끈 상태까지 확인한다. 화면 길이만으로 읽기 쉬워졌다고 결론짓지 않는다. [설계 조사](docs/A2O_DESIGN_REVIEW_2026-12-13.md)와 [화면·조작 검토](docs/A2O_UI_REVIEW_2026-12-26.md)에 판단과 한계를 남긴다.
