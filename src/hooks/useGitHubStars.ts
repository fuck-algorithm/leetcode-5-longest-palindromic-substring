import { useEffect, useState } from 'react';
import { getGitHubStars } from '../utils/githubStars';
import { createStarStorage } from '../utils/indexedDbStorage';

export function useGitHubStars() {
  const [stars, setStars] = useState(0);
  useEffect(() => {
    const storage = createStarStorage();
    void getGitHubStars({ storage }).then(setStars);
  }, []);
  return stars;
}
