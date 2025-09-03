import React, { useState, useMemo } from 'react';
import { Layout, ConfigProvider } from 'antd';
import { PageContainer, ProCard } from '@ant-design/pro-components';
import { Outlet } from 'react-router-dom';
import Breadcrumb from './Breadcrumb';
import DrawerComp from './Drawer';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';
import PerformanceMonitor from '../PerformanceMonitor';
import './index.less';

import { ThemeContext, THEME, COLOR_WEAK, COLOR_PRIMARY } from '../../context';

const { Content } = Layout;

function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState(THEME);
  const [colorWeak, setColorWeak] = useState(COLOR_WEAK);
  const [fixedSidebar, setFixedSidebar] = useState(true);
  const [fixedHeader, setFixedHeader] = useState(true);
  const [visible, setVisible] = useState(false);
  const [colorPrimary, setColorPrimary] = useState(COLOR_PRIMARY);
  const [performanceVisible, setPerformanceVisible] = useState(false);

  const toggleSetting = (key, value) => {
    if (key === 'colorWeak') {
      setColorWeak(value);
    }
    if (key === 'fixedSidebar') {
      setFixedSidebar(value);
    }
    if (key === 'fixedHeader') {
      setFixedHeader(value);
    }
    if (key === 'performanceMonitor') {
      setPerformanceVisible(value);
    }
  };

  const store = useMemo(
    () => ({
      theme,
      toggleTheme: setTheme,
      collapsed,
      toggleCollapsed: setCollapsed,
      colorWeak,
      toggleSetting,
      fixedSidebar,
      fixedHeader,
      themeVisible: visible,
      toggleThemeVisible: setVisible,
      colorPrimary,
      toggleColorPrimary: setColorPrimary,
      performanceVisible,
      togglePerformanceVisible: setPerformanceVisible,
    }),
    [collapsed, theme, colorWeak, fixedSidebar, fixedHeader, visible, colorPrimary, performanceVisible],
  );

  const layoutStyle = useMemo(() => {
    if (fixedSidebar && collapsed) {
      return { marginLeft: 80 };
    }
    if (fixedSidebar) {
      return { marginLeft: 200 };
    }

    return { marginLeft: 0 };
  }, [fixedSidebar, collapsed]);

  return (
    <ThemeContext.Provider value={store}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary,
          },
        }}
      >
        <Layout className="site-layout">
          <Sidebar />
          <Layout
            style={{
              minHeight: '100vh',
              ...layoutStyle,
            }}
          >
            <Header />
            <Content
              style={{
                margin: '0 16px',
                paddingTop: fixedHeader ? 48 : 0,
              }}
            >
              <Breadcrumb />
              <PageContainer>
                <ProCard>
                  <Outlet />
                </ProCard>
              </PageContainer>
            </Content>
            <Footer />
            <DrawerComp />
            {/* 性能监控浮动组件 */}
            {performanceVisible && (
              <PerformanceMonitor
                floating
                onClose={() => setPerformanceVisible(false)}
              />
            )}
          </Layout>
        </Layout>
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}

export default App;
