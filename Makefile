PLATFORM ?= linux/amd64
IMAGE_NAME ?= ipmdev/sys-sensors

build:
	docker build --platform=$(PLATFORM) -t $(IMAGE_NAME) .

push:	build
	docker push $(IMAGE_NAME)
