import PageLayout from 'component/page-layout/page-layout';
import Home from 'pages/home/home';
import PostAd from 'pages/post-ad/post-ad';
import { createBrowserRouter } from 'react-router-dom';
import * as ROUTES from 'routes/routes';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PageLayout />,
    children: [
      { index: true, element: <Home /> },
    ],
  },
  { path: ROUTES.POST_AD, element: <PostAd /> },
]);
