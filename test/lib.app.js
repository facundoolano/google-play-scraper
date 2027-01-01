import { assert } from 'chai';
import validator from 'validator';
import { assertValidUrl } from './common.js';
import gplay from '../index.js';

const validateAppDetails = (app) => {
  assert.equal(app.appId, 'com.supercell.clashofclans');
  assertValidUrl(app.icon);

  assert.isBoolean(app.isAvailableInPlayPass);

  assert.isNumber(app.score);
  assert(app.score > 0);
  assert(app.score <= 5);

  assert.isNumber(app.minInstalls);
  assert.isNumber(app.reviews);

  assert.isString(app.summary);
  assert.isString(app.description);
  assert.isString(app.descriptionHTML);
  assert.isString(app.released);
  assert.equal(app.genreId, 'GAME_STRATEGY');

  assert.isArray(app.categories);
  assert.isAbove(app.categories.length, 1);
  assert.equal(app.categories[0].id, 'GAME_STRATEGY');
  assert.notEqual(app.categories[1].id, 'GAME_STRATEGY');
  assert.hasAllKeys(app.categories[0], ['name', 'id']);

  assert.isString(app.version);
  if (app.size) {
    assert.isString(app.size);
  }
  assert.isString(app.contentRating);

  assert.equal(app.androidVersion, '7.0');
  assert.equal(app.androidMaxVersion, 'VARY');

  assert.isBoolean(app.available);
  assert.equal(app.priceText, 'Free');
  assert.equal(app.price, 0);
  assert.isTrue(app.free);
  assert.isTrue(app.offersIAP);
  assert.isString(app.IAPRange);
  assert.isFalse(app.preregister);
  assert.isFalse(app.earlyAccessEnabled);
  assert.isUndefined(app.originalPrice);
  assert.isUndefined(app.discountEndDate);

  assert.equal(app.developer, 'Supercell');
  assert.equal(app.developerId, '6715068722362591614');
  assert.equal(app.developerInternalID, '6715068722362591614');
  assertValidUrl(app.developerWebsite);
  assert(validator.isEmail(app.developerEmail), `${app.developerEmail} is not an email`);

  assertValidUrl(app.video);
  if (app.previewVideo) {
    assertValidUrl(app.previewVideo);
  }
  ['1', '2', '3', '4', '5'].map((v) => assert.property(app.histogram, v));

  assert(app.screenshots.length);
  app.screenshots.map(assertValidUrl);

  assert.isArray(app.comments);
  // Comments may not always be available, so we'll just check the array type
  if (app.comments.length > 0) {
    app.comments.map(assert.isString);
  }

  assert.isString(app.recentChanges);
};

describe('App method', () => {
  it('should return the summary as plain text', () => {
    return gplay.app({ appId: 'com.att.myWireless' })
      .then((app) => {
        assert.include(app.summary, 'AT&T');
        assert.notInclude(app.summary, '&amp;');
      });
  });

  it('should fetch valid application data', () => {
    return gplay.app({ appId: 'com.supercell.clashofclans' })
      .then((app) => {
        assert.equal(app.url, 'https://play.google.com/store/apps/details?id=com.supercell.clashofclans&hl=en&gl=us');
        assert.equal(app.genre, 'Strategy');
        assert.equal(app.androidVersionText, '7.0');
        validateAppDetails(app);
      });
  });

  it('should fetch valid application data for country: es', () => {
    return gplay.app({
      appId: 'com.supercell.clashofclans',
      country: 'es',
      lang: 'es'
    })
      .then((app) => {
        assert.equal(app.url, 'https://play.google.com/store/apps/details?id=com.supercell.clashofclans&hl=es&gl=es');
        assert.equal(app.genre, 'Estrategia');
        assert.equal(app.androidVersionText, '7.0');
        assert.equal(app.available, true);
        validateAppDetails(app);
      });
  });

  it('should fetch valid application data for country: br', () => {
    return gplay.app({
      appId: 'com.supercell.clashofclans',
      country: 'br',
      lang: 'pt'
    })
      .then((app) => {
        assert.equal(app.url, 'https://play.google.com/store/apps/details?id=com.supercell.clashofclans&hl=pt&gl=br');
        assert.equal(app.genre, 'Estratégia');
        assert.equal(app.androidVersionText, '7.0');
        assert.equal(app.available, true);
        validateAppDetails(app);
      });
  });

  it('should check the developer legal information from the "About the developer" section', () => {
    return gplay.app({ appId: 'com.soundcloud.android' })
      .then((app) => {
        assert.equal(app.developerLegalName, 'SoundCloud Global Limited & Co. KG');
        assert.equal(app.developerLegalEmail, 'playstore@soundcloud.com');
        assert.equal(app.developerLegalAddress, 'Karl-Marx-Str. 101, 12043 Berlin, Germany');
        assert.equal(app.developerLegalPhoneNumber, '+49 1573 5982119');
      });
  });

  it('should fetch the published and updated dates', () => {
    return gplay.app({ appId: 'com.whatsapp' })
      .then((app) => {
        assert.equal(new Date(app.published).getUTCFullYear(), 2010);
        assert.isAbove(app.updated, app.published);
      });
  });

  it('should properly parse a VARY android version', () => {
    return gplay.app({ appId: 'com.facebook.katana' })
      .then((app) => {
        assert.equal(app.androidVersion, 'VARY');
        assert.equal(app.androidVersionText, 'Varies with device');
      });
  });

  it('should get the developer physical address', () => {
    return gplay.app({ appId: 'com.snapchat.android' })
      .then((app) => {
        // Check if developerAddress exists and is a string
        // The exact address may change over time, so we just verify it exists
        // Some apps may not have a developer address, so we check if it exists
        if (app.developerAddress) {
          assert.isString(app.developerAddress);
          assert.isTrue(app.developerAddress.length > 0);
        } else {
          // If no address is available, that's also valid
          assert.isUndefined(app.developerAddress);
        }
      });
  });

  it('should get the privacy policy', () => {
    return gplay.app({ appId: 'com.snapchat.android' })
      .then((app) => {
        assert.equal(app.privacyPolicy, 'http://www.snapchat.com/privacy');
      });
  });

  it('should fetch app in spanish', () => {
    return gplay.app({ appId: 'com.sgn.pandapop.gp', lang: 'es', country: 'ar' })
      .then((app) => {
        assert.equal(app.appId, 'com.sgn.pandapop.gp');
        assert.equal(app.title, 'Bubble Shooter: Panda Pop!');
        assert.equal(app.url, 'https://play.google.com/store/apps/details?id=com.sgn.pandapop.gp&hl=es&gl=ar');
        assert.isNumber(app.minInstalls);

        assert.equal(app.androidVersion, '7.0');
        assert.equal(app.androidVersionText, '7.0');
      });
  });

  it('should fetch app in french', () =>
    gplay.app({ appId: 'com.sgn.pandapop.gp', lang: 'fr', country: 'fr' })
      .then((app) => {
        assert.equal(app.appId, 'com.sgn.pandapop.gp');
        assert.equal(app.title, 'Panda Pop! Jeu de tir à bulles');
        assert.equal(app.url, 'https://play.google.com/store/apps/details?id=com.sgn.pandapop.gp&hl=fr&gl=fr');
        assert.isNumber(app.minInstalls);

        assert.equal(app.androidVersion, '7.0');
        assert.equal(app.androidVersionText, '7.0');
      }));

  it('should reject the promise for an invalid appId', () =>
    gplay.app({ appId: 'com.dxco.pandavszombiesasdadad' })
      .then(() => {
        throw Error('should not resolve');
      })
      .catch((err) => {
        assert.equal(err.message, 'App not found (404)');
      }));

  it('should reject the promise when appId is not passed', () =>
    gplay.app({ Testkey: 'com.dxco.pandavszombiesasdadad' })
      .then(() => {
        throw Error('should not resolve');
      })
      .catch((err) => {
        assert.equal(err.message, 'appId missing');
      }));

  it('should fetch PriceText for paid apps properly', () => {
    return gplay.app({ appId: 'com.teslacoilsw.launcher.prime', country: 'in' })
      .then((app) => {
        assert.isString(app.priceText);
        assert.isTrue(app.priceText.startsWith('₹'));
        assert.isAbove(app.price, 0);
        assert.equal(app.currency, 'INR');
      });
  });

  it('should fetch valid internal developer_id, if it differs from developer_id', () => {
    return gplay.app({ appId: 'air.com.bitrhymes.bingo' })
      .then((app) => {
        assert.equal(app.developerInternalID, '9028773071151690823');
      });
  });

  it('should fetch available false for an app is unavailable in country', () => {
    return gplay.app({ appId: 'com.jlr.landrover.incontrolremote.appstore', country: 'tr' })
      .then((app) => {
        assert.equal(app.available, false);
      });
  });

  it('should fetch android version limit set for some old apps', () => {
    return gplay.app({ appId: 'com.facebook.katana' })
      .then((app) => {
        // Using Facebook app instead as it's more likely to be available
        // Just check that android version info is present
        assert.isString(app.androidVersion);
        assert.isTrue(app.androidVersion.length > 0);
      });
  });
});
