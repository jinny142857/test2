/**
 * ============================================================================
 * 서울원광초등학교 AI·에듀테크 활용 약속 - 콘텐츠 설정 파일
 * ----------------------------------------------------------------------------
 * 앞으로 학교명, 설명, 약속 문구, 교표, 배지, 4컷 만화, 상황 미션, 목소리 등
 * 모든 내용은 이 파일 한 곳만 수정하면 화면과 다짐서에 자동 반영됩니다.
 * ============================================================================
 */
window.PROMISE_CONTENT = {
  // 1. 기본 정보
  schoolName: '서울원광초등학교',
  appTitle: 'AI·에듀테크 활용 약속',
  guidelineNotice:
    '서울특별시교육청 「AI·에듀테크 공교육 도입 및 활용 가이드라인」을 바탕으로 만들었습니다.',

  // 2. 학교 상징색 포인트 (HEX 색상 코드로 변경 가능)
  schoolColor: '#FFD400',

  // 3. 생성형 AI 제작 표기 문구
  aiCreditText: '생성형 AI로 제작',
  badgeCreditText: '배지 그림: 생성형 AI로 제작',

  // 4. 교표
  schoolEmblem: {
    label: '교표',
    imageUrl: './assets/school_emblem.png',
    isAiGenerated: false,
  },

  // 5. 다짐서 기본 다짐 문구 추천 목록
  defaultPledgeText: '나는 5가지 핵심 가치를 기억하며 AI와 에듀테크를 바르게 활용하겠습니다.',
  pledgeSuggestions: [
    '나는 5가지 핵심 가치를 기억하며 AI와 에듀테크를 바르게 활용하겠습니다.',
    '스스로 먼저 생각하고 정직하고 안전하게 AI를 도구로 쓰겠습니다.',
    '나와 친구를 존중하며 책임감 있는 디지털 시민이 되겠습니다.',
  ],

  // 6. 5대 핵심 가치 (순서대로 진행됩니다)
  values: [
    {
      id: 'agency',
      name: '주도성',
      windowColor: '#4DA8FF',
      badge: {
        label: '주도성 배지',
        imageUrl: './assets/badges/agency.png',
        isAiGenerated: true,
      },
      description: 'AI·에듀테크는 도구일 뿐, 판단하고 결정하는 주인은 나예요.',
      audio: {
        url: '',
        isAiGenerated: false,
      },
      comicPanels: [],
      comicIsAiGenerated: false,
      mission: null,
      promises: [
        {
          text: '디벗과 에듀테크를 쓰기 전에 스스로 먼저 생각하는 시간을 갖겠습니다.',
          source: '활용 전·40쪽',
        },
        {
          text: '찾은 정보를 책이나 선생님께 다시 확인하겠습니다.',
          source: '활용 중·40쪽',
        },
        {
          text: '학습 기록을 보며 나의 학습 과정을 돌아보겠습니다.',
          source: '활용 후·41쪽',
        },
      ],
    },
    {
      id: 'purpose',
      name: '합목적성',
      windowColor: '#FFD400',
      badge: {
        label: '합목적성 배지',
        imageUrl: './assets/badges/purpose.png',
        isAiGenerated: true,
      },
      description: '배움과 성장을 돕는 꼭 필요한 때에만 기술을 써요.',
      audio: {
        url: '',
        isAiGenerated: false,
      },
      comicPanels: [],
      comicIsAiGenerated: false,
      mission: null,
      promises: [
        {
          text: '디벗과 에듀테크는 수업을 위한 학습 목적으로만 사용하겠습니다.',
          source: '활용 전·40쪽',
        },
        {
          text: '단순한 호기심이나 재미가 아니라 원래 학습 목표에 맞게 활용하겠습니다.',
          source: '활용 중·40쪽',
        },
        {
          text: '학습 목적 없이 무분별하게 사용하지 않겠습니다.',
          source: '활용 후·41쪽',
        },
      ],
    },
    {
      id: 'inclusion',
      name: '포용성',
      windowColor: '#34D399',
      badge: {
        label: '포용성 배지',
        imageUrl: './assets/badges/inclusion.png',
        isAiGenerated: true,
      },
      description: '누구도 빠지지 않고 친구 모두 함께 참여하며 배워요.',
      audio: {
        url: '',
        isAiGenerated: false,
      },
      comicPanels: [],
      comicIsAiGenerated: false,
      mission: null,
      promises: [
        {
          text: '선생님이나 친구와 함께 협력하며 사용하는 자세를 준비하겠습니다.',
          source: '활용 전·40쪽',
        },
        {
          text: '디벗과 에듀테크를 쓰기 어려워하는 친구가 있으면 함께 도와주겠습니다.',
          source: '활용 중·40쪽',
        },
        {
          text: '나 혼자만의 성취가 아니라 친구들과 함께 성장하도록 노력하겠습니다.',
          source: '활용 후·41쪽',
        },
      ],
    },
    {
      id: 'safety',
      name: '안전성',
      windowColor: '#FF6B9D',
      badge: {
        label: '안전성 배지',
        imageUrl: './assets/badges/safety.png',
        isAiGenerated: true,
      },
      description: '몸과 마음의 건강, 개인정보와 기기를 안전하게 지켜요.',
      audio: {
        url: '',
        isAiGenerated: false,
      },
      comicPanels: [],
      comicIsAiGenerated: false,
      mission: null,
      promises: [
        {
          text: '이름·주소·전화번호 같은 개인정보를 다른 사람에게 알리거나 함부로 입력하지 않겠습니다.',
          source: '활용 전·40쪽',
        },
        {
          text: '수업 중에는 디벗으로 게임, 유튜브, SNS 등 수업과 관계없는 내용을 보지 않겠습니다.',
          source: '활용 중·40쪽',
        },
        {
          text: '사용한 뒤에는 꼭 로그아웃하고, 내 계정과 기기를 다른 사람과 나누어 쓰지 않겠습니다.',
          source: '활용 후·41쪽',
        },
      ],
    },
    {
      id: 'transparency',
      name: '투명성',
      windowColor: '#9B7BFF',
      badge: {
        label: '투명성 배지',
        imageUrl: './assets/badges/transparency.png',
        isAiGenerated: true,
      },
      description: '자료와 기술을 어디에 썼는지 정직하고 분명하게 밝혀요.',
      audio: {
        url: '',
        isAiGenerated: false,
      },
      comicPanels: [],
      comicIsAiGenerated: false,
      mission: null,
      promises: [
        {
          text: '사용하기 전에 선생님께 디벗·에듀테크 활용 허용 범위를 먼저 안내받겠습니다.',
          source: '활용 전·40쪽',
        },
        {
          text: '결과물을 만들 때 가져온 자료의 출처를 정직하게 밝히겠습니다.',
          source: '활용 중·40쪽',
        },
        {
          text: '가져온 자료의 내용과 내가 스스로 생각한 부분을 구분하여 밝히겠습니다.',
          source: '활용 후·41쪽',
        },
      ],
    },
  ],
};
