Package.describe({
  name: 'idreesia-common',
  version: '1.0.0',
  summary: 'Contains common code used by both the Web, Mobile and Jobs app',
});

Package.onUse(api => {
  api.addFiles('private/models/face_detection_yunet_2023mar.onnx', 'server', {
    isAsset: true,
  });
  api.addFiles('private/models/face_recognition_sface_2021dec.onnx', 'server', {
    isAsset: true,
  });
  api.addFiles('private/models/text_detection_ppocrv4.onnx', 'server', {
    isAsset: true,
  });
  api.addFiles(
    'private/models/text_recognition_ppocrv5_en_48x320.onnx',
    'server',
    { isAsset: true }
  );
  api.addFiles('private/models/text_recognition_ppocrv5_en_dict.txt', 'server', {
    isAsset: true,
  });

  api.versionsFrom('3.5');
  api.use('ecmascript');
  api.use('typescript');
  api.use('accounts-password');
  api.use('aldeed:collection2', 'server');
});
