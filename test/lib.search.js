import { assert } from 'chai';
import gplay from '../index.js';
import { assertValidApp, assertIdsInArray } from './common.js';

describe('Search method', () => {
  it('should fetch a valid application list', () => {
    return gplay
      .search({ term: 'Panda vs Zombies' })
      .then((apps) => apps.map(assertValidApp));
  });

  describe('additional properties', () => {
    it('should fetch a valid application list with developer property', () => {
      return gplay
        .search({
          term: 'com.google.android.gm'
        })
        .then((apps) => apps.map((app) => assert.isString(app.developer)));
    });

    it('should fetch a valid application list with developerId property', () => {
      return gplay
        .search({
          term: 'com.google.android.gm'
        })
        .then((apps) => apps.map((app) => assert.isString(app.developerId)));
    });
  });

  it('should return the summary of an exact match as plain text', () => {
    return gplay
      .search({ term: 'at&t' })
      .then((apps) => {
        const app = apps.find((a) => a.appId === 'com.att.myWireless');
        assert.include(app.summary, 'AT&T');
        assert.notInclude(app.summary, '&amp;');
      });
  });

  it('should validate the results number', function () {
    const count = 5;
    return gplay
      .search({
        term: 'vr',
        num: count
      })
      .then((apps) => {
        apps.map(assertValidApp);
        assert(
          apps.length === count,
          `should return ${count} items but ${apps.length} returned`
        );
      });
  });

  // preregister tend to have some fields missing, increasing chances of failure
  // by searching "preregister" we have more chances of getting some in the results
  it('should search for pre register', () =>
    gplay
      .search({ term: 'preregister', num: 10 })
      .then((apps) => apps.map(assertValidApp)));

  it('should search for pre register with fullDetail', () =>
    gplay
      .search({ term: 'preregister', num: 10, fullDetail: true })
      .then((apps) => apps.map(assertValidApp)));

  it('should fetch multiple pages of distinct results', () =>
    gplay.search({ term: 'p', num: 55 }).then((apps) => {
      assert.equal(apps.length, 55, 'should return as many apps as requested');
    }));

  it('should fetch multiple pages of when not starting from cluster of subsections', () =>
    gplay.search({ term: 'p', num: 65 }).then((apps) => {
      assert.equal(apps.length, 65, 'should return as many apps as requested');
    }));

  describe('price filter', () => {
    it('should return only free apps when price is free', () =>
      gplay.search({ term: 'minecraft', price: 'free' }).then((apps) => {
        assert.isNotEmpty(apps);
        assert.isTrue(apps.every((app) => app.free));
      }));

    // paid apps on a 100% discount are listed with price 0, so not every result has a price
    it('should return paid apps when price is paid', () =>
      gplay.search({ term: 'minecraft', price: 'paid' }).then((apps) => {
        assert.isAbove(apps.filter((app) => app.price > 0).length, apps.length / 2);
      }));

    it('should return both free and paid apps when price is all', () =>
      gplay.search({ term: 'minecraft', price: 'all' }).then((apps) => {
        assert.isTrue(apps.some((app) => app.free));
        assert.isTrue(apps.some((app) => app.price > 0));
      }));
  });

  describe('country and language specific', () => {
    describe('without more results section', () => {
      it('should fetch a valid application list for eu country', () => {
        return gplay
          .search({ term: 'Panda vs Zombies', country: 'GH' })
          .then((apps) => apps.map(assertValidApp));
      });

      it('should fetch a valid application list for non eu country', () => {
        return gplay
          .search({ term: 'Facebook', country: 'GE' })
          .then((apps) => apps.map(assertValidApp));
      });

      it('should fetch a valid application list for eu country with specific language', () => {
        return gplay
          .search({ term: 'Panda vs Zombies', country: 'BE', lang: 'it' })
          .then((apps) => apps.map(assertValidApp));
      });
    });
  });

  describe('more results mapping', () => {
    it('should return few netflix apps', () => {
      return gplay.search({ term: 'netflix' }).then((apps) => {
        assert.isAbove(apps.length, 0);
        apps.map(assertValidApp);
        assert.isTrue(
          apps.some((app) => app.developer.toLowerCase().includes('netflix')),
          'at least one result should be from Netflix'
        );
      });
    });

    it('should return few netflix apps from german store with german language', () => {
      return gplay
        .search({ term: 'netflix', lang: 'de', country: 'DE' })
        .then((apps) => {
          assert.isAbove(apps.length, 1);
          apps.map(assertValidApp);
          assert.isTrue(
            apps.some((app) => app.developer.toLowerCase().includes('netflix')),
            'at least one result should be from Netflix'
          );
        });
    });

    it('should return few google mail apps', () => {
      return gplay.search({ term: 'gmail' }).then((apps) => {
        assert.isAbove(apps.length, 0);
        apps.map(assertValidApp);
        assert.isTrue(
          apps.some((app) => app.developer === 'Google LLC'),
          'at least one result should be from Google LLC'
        );
      });
    });

    it('should return apps for search with a category as query', () => {
      return gplay
        .search({ term: 'games' })
        .then((apps) => assertIdsInArray(apps, 'com.kiloo.subwaysurf'));
    });

    describe('exact match', () => {
      it('should include the exact match app when search term is an exact app name', () => {
        return gplay.search({ term: 'Google Chrome' }).then((apps) => {
          assert.isAbove(apps.length, 0);
          apps.map(assertValidApp);
          assert.isTrue(
            apps.some((app) => app.appId === 'com.android.chrome'),
            'Google Chrome (com.android.chrome) should appear in results for exact name search'
          );
        });
      });

      it('should include the exact match app when search term is an exact app name in german store', () => {
        return gplay
          .search({ term: 'Google Chrome', lang: 'de', country: 'DE' })
          .then((apps) => {
            assert.isAbove(apps.length, 0);
            apps.map(assertValidApp);
            assert.isTrue(
              apps.some((app) => app.appId === 'com.android.chrome'),
              'Google Chrome (com.android.chrome) should appear in results for exact name search in german store'
            );
          });
      });
    });

    it('should return empty set when no results found', () => {
      return gplay
        .search({ term: 'asdasdyxcnmjysalsaflaslf' })
        .then(assert.isEmpty);
    });

    it('should return empty set when no results found in eu country store', () => {
      return gplay
        .search({ term: 'ASyyDASDyyASDASD', country: 'DE', lang: 'SP' })
        .then(assert.isEmpty);
    });

    it('should return empty set when no results found in us store with other language', () => {
      return gplay
        .search({ term: 'ASyyDASDyyASDASD', country: 'US', lang: 'FR' })
        .then(assert.isEmpty);
    });
  });

  describe('suggested search', () => {
    it('should return apps from suggested search', () => {
      return gplay.search({ term: 'runing app' }).then((apps) => {
        apps.map(assertValidApp);
        assertIdsInArray(
          apps,
          'com.runtastic.android',
          'running.tracker.gps.map',
          'com.google.android.apps.fitness'
        );
      });
    });

    it('should return apps from suggested search in european country', () => {
      return gplay
        .search({ term: 'runing tracker', country: 'GR' })
        .then((apps) => {
          apps.map(assertValidApp);
          assertIdsInArray(
            apps,
            'com.runtastic.android',
            'running.tracker.gps.map'
          );
        });
    });
  });
});
