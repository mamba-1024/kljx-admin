// 实现一个保持上一次状态的 React Hook

import React, { useState, useRef, useEffect } from 'react';

function usePreviousState(value) {
  console.log('value', value);
  const ref = useRef(undefined);
  useEffect(() => {
    ref.current = value;
    console.log('ref1111', ref.current);
  }, [value]);
  console.log('ref000', ref.current);
  return ref.current;
}
export default function Test() {
  const [count, setCount] = useState(0);
  const previousCount = usePreviousState(count);
  console.log('previousCount', previousCount);
  return (
    <div>
      <p>当前计数：{count}</p>
      <p>上一个计数：{previousCount}</p>
      <button onClick={() => setCount(count + 1)}>增加计数</button>
    </div>
  );
}
